
import React, { useState, useEffect, useRef } from 'react';
import Login from './components/Login';
import OfferCard from './components/OfferCard';
import OfferDetail from './components/OfferDetail';
import Profile from './components/Profile';
import BusinessDashboard from './components/BusinessDashboard';
import { UserProfile, Offer, AppView, OfferCategory, AppNotification } from './types';
import { Menu, Search, Sparkles, MapPin, Grid, LogOut, Pizza, Shirt, Smartphone, ShoppingBag, Navigation, X, Bookmark, Heart, Loader2, Filter, BellRing, BellOff, Trash2, CheckCheck, Gift, Bell, Store, Shield, CheckCircle2, ChevronRight } from 'lucide-react';
import { generateAiOffers } from './services/geminiService';
import { requestNotificationPermission, onMessageListener } from './services/firebase';
import { useLanguage } from './contexts/LanguageContext';
import { Language } from './translations';

// Mock Data Initializer with Coordinates (Indian Cities)
const INITIAL_OFFERS: Offer[] = [
  {
    id: '1',
    title: '50% Off Summer Collection',
    shopName: 'Zara Phoenix Mall',
    description: 'Get exclusive discounts on all summer wear. Limited time offer for this week only.',
    imageUrl: 'https://loremflickr.com/800/600/fashion,model,dress?random=1',
    additionalImages: [
      'https://loremflickr.com/800/600/clothes,summer?random=101',
      'https://loremflickr.com/800/600/clothing store,boutique,interior?random=102' 
    ],
    discountPercentage: 50,
    price: 5000,
    expiresAt: new Date(new Date().getTime() + 24 * 60 * 60 * 1000), // 24 hours from now
    phoneNumber: '+919876543210',
    address: 'Phoenix Palladium, Lower Parel, Mumbai, Maharashtra',
    websiteUrl: 'https://ai.studio/apps/drive/1WppJJ-C-NEKm3kOw8TmuGyER2-mU-FJq',
    category: 'Fashion',
    latitude: 18.9936, 
    longitude: 72.8258,
    averageRating: 4.5,
    reviewCount: 128
  },
  {
    id: '2',
    title: 'Buy 1 Get 1 Free Pizza',
    shopName: 'Domino\'s CP',
    description: 'Valid on medium and large pizzas. Order now for delivery or pickup.',
    imageUrl: 'https://loremflickr.com/800/600/pizza,food?random=2',
    additionalImages: [
      'https://loremflickr.com/800/600/pizza,cheese,slice?random=201',
      'https://loremflickr.com/800/600/pizzeria,restaurant,interior?random=202' 
    ],
    discountPercentage: 100,
    price: 600,
    expiresAt: new Date(new Date().getTime() + 2 * 60 * 60 * 1000), // 2 hours
    phoneNumber: '+919876500001',
    address: 'Connaught Place, New Delhi, Delhi',
    websiteUrl: 'https://ai.studio/apps/drive/1WppJJ-C-NEKm3kOw8TmuGyER2-mU-FJq',
    category: 'Food',
    latitude: 28.6304, 
    longitude: 77.2177,
    averageRating: 4.8,
    reviewCount: 342
  },
  {
    id: '3',
    title: 'Electronics Mega Sale',
    shopName: 'Croma Electronics',
    description: 'Up to 30% off on Laptops and Smartphones. Visit the store today!',
    imageUrl: 'https://loremflickr.com/800/600/laptop,technology?random=3',
    additionalImages: [
      'https://loremflickr.com/800/600/smartphone,gadget?random=301',
      'https://loremflickr.com/800/600/electronics store,retail shop?random=302' 
    ],
    discountPercentage: 30,
    price: 45000,
    expiresAt: new Date(new Date().getTime() + 48 * 60 * 60 * 1000),
    phoneNumber: '+918000112233',
    address: 'Indiranagar, Bengaluru, Karnataka',
    websiteUrl: 'https://ai.studio/apps/drive/1WppJJ-C-NEKm3kOw8TmuGyER2-mU-FJq',
    category: 'Electronics',
    latitude: 12.9716, 
    longitude: 77.6412,
    averageRating: 4.2,
    reviewCount: 89
  },
  {
    id: '4',
    title: 'Coffee Happy Hour',
    shopName: 'Starbucks Koramangala',
    description: 'Half price Frappuccinos from 2pm to 5pm. Valid at participating locations.',
    imageUrl: 'https://loremflickr.com/800/600/coffee,latte?random=4',
    additionalImages: [
      'https://loremflickr.com/800/600/frappuccino,drink?random=401',
      'https://loremflickr.com/800/600/coffee shop,cafe interior?random=402'
    ],
    discountPercentage: 50,
    price: 400,
    expiresAt: new Date(new Date().getTime() + 5 * 60 * 60 * 1000),
    phoneNumber: '+919988776655',
    address: 'Koramangala 5th Block, Bengaluru, Karnataka',
    websiteUrl: 'https://ai.studio/apps/drive/1WppJJ-C-NEKm3kOw8TmuGyER2-mU-FJq',
    category: 'Food',
    latitude: 12.9352,
    longitude: 77.6245,
    averageRating: 4.6,
    reviewCount: 215
  }
];

// --- Internal Component: Permission Wizard ---
interface PermissionWizardProps {
  onComplete: () => void;
  onRequestLocation: () => Promise<boolean>;
  onRequestNotifications: () => Promise<boolean>;
}

const PermissionWizard: React.FC<PermissionWizardProps> = ({ onComplete, onRequestLocation, onRequestNotifications }) => {
  const [step, setStep] = useState(0); // 0: Intro, 1: Requesting, 2: Done
  const [loading, setLoading] = useState(false);
  const [statuses, setStatuses] = useState({ location: false, notification: false });

  const handleStart = async () => {
    setLoading(true);
    setStep(1);

    // Request Location
    try {
      const locResult = await onRequestLocation();
      setStatuses(prev => ({ ...prev, location: locResult }));
    } catch (e) {
      console.error(e);
    }

    // Request Notifications
    try {
      const notifResult = await onRequestNotifications();
      setStatuses(prev => ({ ...prev, notification: notifResult }));
    } catch (e) {
      console.error(e);
    }

    setLoading(false);
    setStep(2);
  };

  if (step === 2) {
    return (
      <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
        <div className="bg-white rounded-2xl p-8 max-w-sm w-full text-center animate-in zoom-in duration-300">
           <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
             <CheckCircle2 size={32} />
           </div>
           <h3 className="text-xl font-bold text-slate-900 mb-2">You're All Set!</h3>
           <p className="text-slate-500 mb-6">
             We've optimized your experience. You can manage these settings anytime in your profile.
           </p>
           <button 
            onClick={onComplete}
            className="w-full py-3 bg-slate-900 text-white font-bold rounded-xl shadow-lg hover:bg-slate-800 transition-colors"
           >
             Start Exploring
           </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl p-6 md:p-8 max-w-sm w-full animate-in slide-in-from-bottom-10 duration-500">
         <div className="text-center mb-6">
            <div className="w-12 h-12 bg-yellow-100 text-yellow-600 rounded-full flex items-center justify-center mx-auto mb-3">
              <Shield size={24} />
            </div>
            <h2 className="text-2xl font-bold text-slate-900">Enable Experience</h2>
            <p className="text-slate-500 text-sm mt-2">
              To give you the best deals nearby, Magnestiq needs a couple of permissions.
            </p>
         </div>

         <div className="space-y-4 mb-8">
            <div className="flex items-center gap-4 p-3 bg-slate-50 rounded-xl border border-slate-100">
               <div className="bg-white p-2 rounded-full shadow-sm text-blue-500">
                 <MapPin size={20} />
               </div>
               <div className="flex-1 text-left">
                 <p className="font-bold text-slate-800 text-sm">Nearby Offers</p>
                 <p className="text-xs text-slate-500">To show shops closest to you.</p>
               </div>
               {step === 1 && (statuses.location ? <CheckCircle2 size={20} className="text-green-500" /> : <Loader2 size={20} className="animate-spin text-slate-400" />)}
            </div>

            <div className="flex items-center gap-4 p-3 bg-slate-50 rounded-xl border border-slate-100">
               <div className="bg-white p-2 rounded-full shadow-sm text-yellow-500">
                 <Bell size={20} />
               </div>
               <div className="flex-1 text-left">
                 <p className="font-bold text-slate-800 text-sm">Flash Sales</p>
                 <p className="text-xs text-slate-500">Instant alerts for expiring deals.</p>
               </div>
               {step === 1 && (statuses.notification ? <CheckCircle2 size={20} className="text-green-500" /> : <Loader2 size={20} className="animate-spin text-slate-400" />)}
            </div>
         </div>

         <button 
           onClick={handleStart}
           disabled={loading}
           className="w-full py-3.5 bg-yellow-400 text-slate-900 font-bold rounded-xl shadow-lg shadow-yellow-100 hover:bg-yellow-500 transition-colors flex items-center justify-center gap-2"
         >
           {loading ? (
             <>Processing...</>
           ) : (
             <>Continue <ChevronRight size={18} /></>
           )}
         </button>
         
         {!loading && (
           <button onClick={onComplete} className="w-full mt-4 text-xs text-slate-400 font-medium hover:text-slate-600">
             Skip for now
           </button>
         )}
      </div>
    </div>
  );
};


export const App: React.FC = () => {
  const { setLanguage, t } = useLanguage();
  const [view, setView] = useState<AppView>(AppView.LOGIN);
  const [user, setUser] = useState<UserProfile | null>(null);
  
  // Initialize offers from LocalStorage
  const [offers, setOffers] = useState<Offer[]>(() => {
    const saved = localStorage.getItem('magnestiq_offers_data');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return parsed.map((o: any) => ({
          ...o,
          expiresAt: new Date(o.expiresAt),
          startsAt: o.startsAt ? new Date(o.startsAt) : undefined
        }));
      } catch (e) {
        console.error("Failed to parse saved offers", e);
        return INITIAL_OFFERS;
      }
    }
    return INITIAL_OFFERS;
  });

  const [showProfile, setShowProfile] = useState(false);
  const [selectedOffer, setSelectedOffer] = useState<Offer | null>(null);
  const [generating, setGenerating] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<OfferCategory | 'All' | 'Saved'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'All' | 'Active' | 'Expiring' | 'Expired'>('All');
  
  // Location States
  const [userLocation, setUserLocation] = useState<{lat: number, lng: number} | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [locationLoading, setLocationLoading] = useState(false);
  
  const [userRatings, setUserRatings] = useState<Record<string, number>>({});
  const [savedOfferIds, setSavedOfferIds] = useState<Set<string>>(new Set());

  // Notification State
  const [fcmToken, setFcmToken] = useState<string | null>(null);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [toast, setToast] = useState<{title: string, body: string} | null>(null);
  const notifDropdownRef = useRef<HTMLDivElement>(null);

  // Permission Flow State
  const [showPermissionWizard, setShowPermissionWizard] = useState(false);

  // Persist offers
  useEffect(() => {
    localStorage.setItem('magnestiq_offers_data', JSON.stringify(offers));
  }, [offers]);

  // Sync Tabs
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'magnestiq_offers_data' && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          const hydrated = parsed.map((o: any) => ({
            ...o,
            expiresAt: new Date(o.expiresAt),
            startsAt: o.startsAt ? new Date(o.startsAt) : undefined
          }));
          setOffers(hydrated);
        } catch (err) {
          console.error("Sync error", err);
        }
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  useEffect(() => {
    const savedUser = localStorage.getItem('magnestiq_user');
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      if (!parsedUser.role) parsedUser.role = 'CUSTOMER';
      // Ensure language property exists for legacy users
      if (!parsedUser.language) parsedUser.language = 'English';
      
      setUser(parsedUser);
      // Sync Language Context
      setLanguage(parsedUser.language as Language);
      
      setView(AppView.DASHBOARD);
    }

    const savedRatings = localStorage.getItem('magnestiq_user_ratings');
    if (savedRatings) setUserRatings(JSON.parse(savedRatings));

    const savedOffers = localStorage.getItem('magnestiq_saved_offers');
    if (savedOffers) setSavedOfferIds(new Set(JSON.parse(savedOffers)));

    const savedToken = localStorage.getItem('magnestiq_fcm_token');
    if (savedToken) setFcmToken(savedToken);

    // Deep Link
    const params = new URLSearchParams(window.location.search);
    const offerId = params.get('offerId');
    if (offerId) {
      const found = offers.find(o => o.id === offerId);
      if (found) {
        setSelectedOffer(found);
        window.history.replaceState({}, '', window.location.pathname);
      }
    }

    const handleClickOutside = (event: MouseEvent) => {
      if (notifDropdownRef.current && !notifDropdownRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [offers, setLanguage]);

  // Handle First Time Permissions
  useEffect(() => {
    if (view === AppView.DASHBOARD && user?.role === 'CUSTOMER') {
      const hasAskedPermissions = localStorage.getItem('magnestiq_permissions_asked');
      if (!hasAskedPermissions) {
        // Delay slightly for smoother entrance
        const timer = setTimeout(() => setShowPermissionWizard(true), 800);
        return () => clearTimeout(timer);
      } else {
        // If already asked, and we don't have location yet, try to get it silently if permission exists
        if (!userLocation) {
          requestLocation(true); // Silent mode
        }
      }
    }
  }, [view, user?.role]);

  const handleNewNotification = (title: string, body: string, type: 'OFFER' | 'SYSTEM' = 'OFFER', offerId?: string) => {
    setToast({ title, body });
    setTimeout(() => setToast(null), 5000);

    const newNotif: AppNotification = {
      id: Date.now().toString(),
      title,
      message: body,
      timestamp: Date.now(),
      read: false,
      type,
      offerId
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  useEffect(() => {
    onMessageListener().then((payload: any) => {
      console.log('Notification received:', payload);
      handleNewNotification(
        payload?.notification?.title || 'New Offer!',
        payload?.notification?.body || 'Check out the latest deals.'
      );
    });
  }, []);

  const requestLocation = async (silent = false): Promise<boolean> => {
    if (!navigator.geolocation) {
      if (!silent) setLocationError("Geolocation is not supported by this browser.");
      return false;
    }

    if (!silent) {
      setLocationLoading(true);
      setLocationError(null);
    }

    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          
          setUserLocation({ lat, lng });

          // Reverse Geocode to update City and use Current Location
          try {
            // Using OSM Nominatim for reverse geocoding
            const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
            const data = await response.json();
            
            if (data && data.address) {
              const address = data.address;
              // Prioritize city -> town -> village -> suburb -> county
              const detectedCity = address.city || address.town || address.village || address.suburb || address.county || address.state_district;
              
              if (detectedCity) {
                console.log("Detected City:", detectedCity);
                
                setUser((prevUser) => {
                   if (prevUser) {
                     const updatedUser = { ...prevUser, city: detectedCity };
                     localStorage.setItem('magnestiq_user', JSON.stringify(updatedUser));
                     return updatedUser;
                   }
                   return prevUser;
                });

                if (!silent) {
                  handleNewNotification('Location Updated', `We've updated your location to ${detectedCity} to find the best offers nearby.`, 'SYSTEM');
                }
                
                // Immediately load offers for the detected location
                loadAiOffers(detectedCity);
              }
            }
          } catch (err) {
            console.error("Reverse geocoding failed", err);
          }

          setLocationError(null);
          setLocationLoading(false);
          resolve(true);
        },
        (error) => {
          let errorMessage = "Unable to access location.";
          if (error.code === error.PERMISSION_DENIED) {
            errorMessage = "Location access denied.";
          }
          if (!silent) setLocationError(errorMessage);
          setLocationLoading(false);
          resolve(false);
        },
        { 
          enableHighAccuracy: true, 
          timeout: 10000, 
          maximumAge: 0 // Force fresh location
        }
      );
    });
  };

  const handleEnableNotifications = async (): Promise<boolean> => {
    const token = await requestNotificationPermission();
    if (token) {
      setFcmToken(token);
      localStorage.setItem('magnestiq_fcm_token', token);
      
      // Only show toast if triggered manually, not during wizard to avoid clutter
      if (!showPermissionWizard) {
        handleNewNotification(
          "Notifications Enabled",
          "You will now receive alerts for the best offers nearby.",
          "SYSTEM"
        );
      }
      return true;
    }
    return false;
  };

  const handleWizardComplete = () => {
    localStorage.setItem('magnestiq_permissions_asked', 'true');
    setShowPermissionWizard(false);
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleNotificationClick = (notif: AppNotification) => {
    setNotifications(prev => prev.map(n => n.id === notif.id ? { ...n, read: true } : n));
    if (notif.offerId) {
      const offer = offers.find(o => o.id === notif.offerId);
      if (offer) {
        setSelectedOffer(offer);
        setShowNotifications(false);
      }
    }
  };

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; 
    const dLat = deg2rad(lat2 - lat1);
    const dLon = deg2rad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const d = R * c; 
    return d;
  };

  const deg2rad = (deg: number) => {
    return deg * (Math.PI / 180);
  };

  const handleLogin = (loggedInUser: UserProfile) => {
    setUser(loggedInUser);
    setLanguage(loggedInUser.language as Language);
    localStorage.setItem('magnestiq_user', JSON.stringify(loggedInUser));
    setView(AppView.DASHBOARD);
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('magnestiq_user');
    setView(AppView.LOGIN);
    setShowProfile(false);
  };

  const handleUpdateProfile = (updatedUser: UserProfile) => {
    setUser(updatedUser);
    localStorage.setItem('magnestiq_user', JSON.stringify(updatedUser));
  };

  const handleRateOffer = (offerId: string, rating: number) => {
    const newUserRatings = { ...userRatings, [offerId]: rating };
    setUserRatings(newUserRatings);
    localStorage.setItem('magnestiq_user_ratings', JSON.stringify(newUserRatings));

    setOffers(prevOffers => prevOffers.map(offer => {
      if (offer.id === offerId) {
        const oldRating = offer.averageRating || 0;
        const oldCount = offer.reviewCount || 0;
        const hasRatedBefore = !!userRatings[offerId];
        
        let newCount = oldCount;
        let newAverage = oldRating;

        if (!hasRatedBefore) {
          newCount = oldCount + 1;
          newAverage = ((oldRating * oldCount) + rating) / newCount;
        } else {
          const previousUserRating = userRatings[offerId];
          const totalScoreWithoutUser = (oldRating * oldCount) - previousUserRating;
          newAverage = (totalScoreWithoutUser + rating) / oldCount;
        }

        return {
          ...offer,
          averageRating: parseFloat(newAverage.toFixed(1)),
          reviewCount: newCount
        };
      }
      return offer;
    }));
  };

  const handleToggleSave = (offerId: string) => {
    const newSaved = new Set(savedOfferIds);
    if (newSaved.has(offerId)) {
      newSaved.delete(offerId);
    } else {
      newSaved.add(offerId);
    }
    setSavedOfferIds(newSaved);
    localStorage.setItem('magnestiq_saved_offers', JSON.stringify(Array.from(newSaved)));
  };

  const loadAiOffers = async (cityOverride?: string) => {
    const targetCity = cityOverride || user?.city;
    if (!targetCity) return;
    
    setGenerating(true);
    const interest = (selectedCategory === 'All' || selectedCategory === 'Saved') ? "fashion, food, technology" : selectedCategory.toLowerCase();
    
    const newOffersData = await generateAiOffers(targetCity, interest);
    
    const newOffers: Offer[] = newOffersData.map((o, idx) => {
      let validCategory: OfferCategory = 'Other';
      const aiCat = o.category ? o.category.charAt(0).toUpperCase() + o.category.slice(1).toLowerCase() : '';
      
      if (['Food', 'Fashion', 'Electronics'].includes(aiCat)) {
        validCategory = aiCat as OfferCategory;
      } else {
        validCategory = 'Other';
      }

      let productKeywords = 'shopping,gift';
      let shopKeywords = 'shop,store';

      if (validCategory === 'Food') {
        productKeywords = 'pizza,burger,sushi,meal';
        shopKeywords = 'restaurant interior,cafe,bistro';
      } else if (validCategory === 'Fashion') {
        productKeywords = 'fashion,dress,clothes,style';
        shopKeywords = 'clothing store,boutique interior,retail shop';
      } else if (validCategory === 'Electronics') {
        productKeywords = 'laptop,smartphone,gadget,tech';
        shopKeywords = 'electronics store,computer shop,tech store';
      }

      const seed = Date.now() + idx;

      return {
        id: `ai-${Date.now()}-${idx}`,
        title: o.title || 'Special Offer',
        shopName: o.shopName || 'Local Shop',
        description: o.description || 'Great deals available now.',
        imageUrl: `https://loremflickr.com/800/600/${productKeywords}?random=${seed}`,
        additionalImages: [
          `https://loremflickr.com/800/600/${productKeywords},detail?random=${seed + 100}`,
          `https://loremflickr.com/800/600/${shopKeywords}?random=${seed + 200}`
        ],
        discountPercentage: o.discountPercentage || 15,
        price: o.price || 1999,
        expiresAt: new Date(new Date().getTime() + Math.random() * 72 * 60 * 60 * 1000), 
        phoneNumber: o.phoneNumber || '+919999999999',
        address: o.address || `${targetCity}, India`,
        websiteUrl: 'https://ai.studio/apps/drive/1WppJJ-C-NEKm3kOw8TmuGyER2-mU-FJq',
        category: validCategory,
        latitude: o.latitude,
        longitude: o.longitude,
        averageRating: parseFloat((3.5 + Math.random() * 1.5).toFixed(1)),
        reviewCount: Math.floor(Math.random() * 100) + 5
      };
    });

    if (newOffers.length > 0) {
      setOffers(prev => [...newOffers, ...prev]);
    }
    setGenerating(false);
  };

  const handleAddBusinessOffer = (newOffer: Offer) => {
    setOffers(prev => [newOffer, ...prev]);
    handleNewNotification('Offer Created', `Your offer "${newOffer.title}" is now live!`, 'SYSTEM');
  };

  const handleDeleteBusinessOffer = (offerId: string) => {
    setOffers(prev => prev.filter(o => o.id !== offerId));
  };

  const filteredOffers = offers.filter(offer => {
    let categoryMatch = true;
    if (selectedCategory === 'Saved') {
      categoryMatch = savedOfferIds.has(offer.id);
    } else if (selectedCategory !== 'All') {
      categoryMatch = offer.category === selectedCategory;
    }
    
    const searchMatch = !searchQuery || 
                        offer.shopName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                        offer.title.toLowerCase().includes(searchQuery.toLowerCase());
    
    const now = new Date().getTime();
    const expiry = new Date(offer.expiresAt).getTime();
    let statusMatch = true;

    if (filterStatus === 'Active') {
      statusMatch = expiry > now;
    } else if (filterStatus === 'Expiring') {
      const hoursLeft = (expiry - now) / (1000 * 60 * 60);
      statusMatch = expiry > now && hoursLeft <= 24;
    } else if (filterStatus === 'Expired') {
      statusMatch = expiry <= now;
    }

    return categoryMatch && searchMatch && statusMatch;
  });

  const categories: (OfferCategory | 'All' | 'Saved')[] = ['All', 'Food', 'Fashion', 'Electronics', 'Other', 'Saved'];

  const getCategoryIcon = (cat: string) => {
    switch(cat) {
      case 'Food': return <Pizza size={16} />;
      case 'Fashion': return <Shirt size={16} />;
      case 'Electronics': return <Smartphone size={16} />;
      case 'Other': return <ShoppingBag size={16} />;
      case 'Saved': return <Heart size={16} />;
      default: return <Grid size={16} />;
    }
  };

  if (view === AppView.LOGIN) {
    return <Login onLogin={handleLogin} />;
  }

  // Common Header Logic
  const renderHeader = () => (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-yellow-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16 gap-4">
            {/* Logo */}
            <div className="flex items-center gap-2 shrink-0">
               <span className="text-2xl font-bold text-slate-900 tracking-tight">Magnestiq</span>
               {user?.role === 'BUSINESS' && <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-bold ml-2">BUSINESS</span>}
            </div>
            
            {/* Right Actions */}
            <div className="flex items-center gap-3 md:gap-4 shrink-0 ml-auto">
              <div className="hidden md:flex items-center gap-1 text-slate-500 bg-white border border-yellow-100 px-3 py-1.5 rounded-full text-sm">
                <MapPin size={14} className={user?.role === 'BUSINESS' ? "text-slate-600" : "text-yellow-600"} />
                <span className="truncate max-w-[100px] font-medium">{user?.city}</span>
              </div>

              {/* Notification Center */}
              <div className="relative" ref={notifDropdownRef}>
                <button
                  onClick={() => {
                    if (fcmToken) {
                      setShowNotifications(!showNotifications);
                    } else {
                      handleEnableNotifications();
                    }
                  }}
                  className={`p-2 rounded-full transition-colors relative ${fcmToken ? 'bg-yellow-100 text-yellow-600 hover:bg-yellow-200' : 'bg-slate-100 text-slate-400 hover:text-slate-600'}`}
                >
                  {fcmToken ? <BellRing size={20} /> : <BellOff size={20} />}
                  {fcmToken && unreadCount > 0 && (
                     <div className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold h-5 w-5 flex items-center justify-center rounded-full border-2 border-white">
                        {unreadCount > 9 ? '9+' : unreadCount}
                     </div>
                  )}
                </button>

                {showNotifications && (
                  <div className="absolute right-0 mt-3 w-80 md:w-96 bg-white rounded-2xl shadow-2xl border border-yellow-100 overflow-hidden animate-in fade-in slide-in-from-top-2 origin-top-right z-50">
                    <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                       <div>
                         <h3 className="font-bold text-slate-800">{t('notifications')}</h3>
                         <p className="text-xs text-slate-500">{unreadCount} unread</p>
                       </div>
                       <div className="flex gap-2">
                         {notifications.length > 0 && (
                            <>
                              <button onClick={markAllRead} className="text-xs text-yellow-600 font-medium hover:underline p-1" title="Mark all read">
                                <CheckCheck size={16} />
                              </button>
                              <button onClick={clearNotifications} className="text-xs text-red-400 font-medium hover:text-red-600 p-1" title="Clear all">
                                <Trash2 size={16} />
                              </button>
                            </>
                         )}
                       </div>
                    </div>
                    
                    <div className="max-h-[60vh] overflow-y-auto">
                      {notifications.length === 0 ? (
                        <div className="p-8 text-center text-slate-400 flex flex-col items-center">
                           <BellOff size={32} className="mb-2 opacity-30" />
                           <p className="text-sm">No notifications yet</p>
                        </div>
                      ) : (
                        <div className="divide-y divide-slate-50">
                          {notifications.map(notif => (
                            <div 
                              key={notif.id}
                              onClick={() => handleNotificationClick(notif)}
                              className={`p-4 hover:bg-yellow-50 transition-colors cursor-pointer flex gap-3 ${!notif.read ? 'bg-yellow-50/50' : 'bg-white'}`}
                            >
                               <div className={`mt-1 p-2 rounded-full h-fit flex-shrink-0 ${notif.type === 'OFFER' ? 'bg-yellow-100 text-yellow-600' : 'bg-slate-100 text-slate-500'}`}>
                                  {notif.type === 'OFFER' ? <Gift size={16} /> : <Bell size={16} />}
                               </div>
                               <div>
                                  <div className="flex justify-between items-start w-full gap-2">
                                     <h4 className={`text-sm font-semibold ${!notif.read ? 'text-slate-900' : 'text-slate-600'}`}>{notif.title}</h4>
                                     {!notif.read && <span className="h-2 w-2 rounded-full bg-red-500 shrink-0 mt-1.5"></span>}
                                  </div>
                                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">{notif.message}</p>
                                  <p className="text-[10px] text-slate-400 mt-2">
                                    {new Date(notif.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                  </p>
                               </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
              
              <button 
                onClick={() => setShowProfile(true)}
                className="relative group shrink-0"
              >
                <img 
                  src={user?.avatarUrl} 
                  alt="User" 
                  className={`w-10 h-10 rounded-full border-2 object-cover transition-colors ${user?.role === 'BUSINESS' ? 'border-slate-200 group-hover:border-slate-800' : 'border-yellow-100 group-hover:border-yellow-400'}`}
                />
                <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
              </button>
            </div>
          </div>
        </div>
      </header>
  );

  return (
    <div className={`min-h-screen flex flex-col relative ${user?.role === 'BUSINESS' ? 'bg-slate-50' : 'bg-yellow-50'}`}>
      
      {/* Permission Wizard Overlay */}
      {showPermissionWizard && (
        <PermissionWizard 
          onComplete={handleWizardComplete}
          onRequestLocation={() => requestLocation(false)}
          onRequestNotifications={handleEnableNotifications}
        />
      )}

      {/* Toast Notification */}
      {toast && (
        <div 
          onClick={() => {
             if (notifications.length > 0) handleNotificationClick(notifications[0]);
             setToast(null);
          }}
          className="fixed top-20 right-4 z-[60] bg-white border border-yellow-200 shadow-xl rounded-xl p-4 max-w-sm animate-in slide-in-from-right-10 duration-300 cursor-pointer hover:bg-yellow-50 transition-colors"
        >
           <div className="flex gap-3">
              <div className="bg-yellow-100 text-yellow-600 p-2 rounded-full h-fit">
                 <BellRing size={20} />
              </div>
              <div>
                 <h4 className="font-bold text-slate-800 text-sm">{toast.title}</h4>
                 <p className="text-slate-500 text-xs mt-0.5">{toast.body}</p>
              </div>
              <button 
                onClick={(e) => { e.stopPropagation(); setToast(null); }} 
                className="text-slate-300 hover:text-slate-500 h-fit"
              >
                 <X size={16} />
              </button>
           </div>
        </div>
      )}

      {renderHeader()}

      {/* Main Content Area */}
      {user?.role === 'BUSINESS' ? (
        <BusinessDashboard 
          user={user} 
          offers={offers} 
          onAddOffer={handleAddBusinessOffer} 
          onDeleteOffer={handleDeleteBusinessOffer}
        />
      ) : (
        /* CUSTOMER DASHBOARD */
        <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
          
          <div className="flex flex-col md:flex-row justify-between items-end mb-8 gap-4">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">{t('city_offers')} <span className="text-yellow-600">{t('near_you')}</span></h1>
              <p className="text-slate-500 mt-1">{t('discover_deals')} <span className="font-semibold text-slate-700">{user?.city}</span>.</p>
            </div>
            
            <div className="w-full md:w-96 relative group">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-5 w-5 text-slate-400 group-focus-within:text-yellow-600 transition-colors" />
                </div>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="block w-full pl-10 pr-3 py-3 border border-yellow-200 rounded-xl leading-5 bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 shadow-sm transition-all"
                  placeholder={t('search_placeholder')}
                />
                {searchQuery && (
                  <button 
                    onClick={() => setSearchQuery('')}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                  >
                    <X size={16} />
                  </button>
                )}
            </div>
          </div>

          {/* Filters Bar */}
          <div className="flex flex-col xl:flex-row gap-4 mb-6 items-start xl:items-center">
            {/* Category Filters */}
            <div className="flex overflow-x-auto pb-2 gap-2 scrollbar-hide flex-1 w-full xl:w-auto">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`
                    flex items-center gap-2 px-4 py-2 rounded-full font-medium text-sm whitespace-nowrap transition-all
                    ${selectedCategory === cat 
                      ? 'bg-yellow-400 text-slate-900 shadow-md shadow-yellow-200' 
                      : 'bg-white text-slate-600 border border-yellow-100 hover:border-yellow-300 hover:text-yellow-700'}
                  `}
                >
                  {getCategoryIcon(cat)}
                  {t(`filter_${cat.toLowerCase()}`) || cat}
                </button>
              ))}
            </div>

            {/* Status Controls */}
            <div className="flex gap-2 flex-wrap sm:flex-nowrap w-full xl:w-auto shrink-0">
               <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Filter size={14} className="text-slate-400" />
                  </div>
                  <select 
                     value={filterStatus}
                     onChange={(e) => setFilterStatus(e.target.value as any)}
                     className="pl-9 pr-8 py-2 bg-white border border-yellow-100 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-yellow-400 appearance-none cursor-pointer hover:bg-yellow-50 transition-colors w-full sm:w-auto"
                  >
                    <option value="All">{t('filter_all')} Status</option>
                    <option value="Active">{t('status_active')}</option>
                    <option value="Expiring">{t('status_expiring')}</option>
                    <option value="Expired">{t('status_expired')}</option>
                  </select>
               </div>
            </div>
          </div>
          
          {/* Offers Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredOffers.map((offer) => {
               let distanceDisplay = '';
               if (userLocation && offer.latitude && offer.longitude) {
                 const dist = calculateDistance(userLocation.lat, userLocation.lng, offer.latitude, offer.longitude);
                 distanceDisplay = `${dist.toFixed(1)} km`;
               }

               return (
                <div key={offer.id} className="h-full relative group">
                  <OfferCard 
                    offer={offer} 
                    onClick={() => setSelectedOffer(offer)}
                    userRating={userRatings[offer.id]}
                    onRate={(rating) => handleRateOffer(offer.id, rating)}
                    isSaved={savedOfferIds.has(offer.id)}
                    onToggleSave={() => handleToggleSave(offer.id)}
                  />
                  {distanceDisplay && (
                    <div className="absolute top-4 right-20 bg-black/60 backdrop-blur-sm text-white text-xs font-bold px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 pointer-events-none">
                      <Navigation size={10} /> {distanceDisplay}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          
          {filteredOffers.length === 0 && (
            <div className="text-center py-20 bg-white rounded-xl border border-dashed border-yellow-200">
              <div className="w-16 h-16 bg-yellow-50 text-yellow-400 rounded-full flex items-center justify-center mx-auto mb-4">
                 {selectedCategory === 'Saved' ? <Bookmark size={32} /> : <Search size={32} />}
              </div>
              <h3 className="text-lg font-medium text-slate-900">
                 {selectedCategory === 'Saved' ? t('no_offers') : t('no_offers')}
              </h3>
              <p className="text-slate-400 mt-1 max-w-md mx-auto">
                {selectedCategory === 'Saved' 
                  ? "You haven't saved any offers yet. Bookmark deals to see them here!" 
                  : `We couldn't find any offers in ${user?.city} matching your criteria.`}
              </p>
              {selectedCategory !== 'Saved' && (
                <div className="mt-6 flex flex-col gap-2 items-center">
                   <button 
                    onClick={() => loadAiOffers()}
                    disabled={generating}
                    className="bg-yellow-400 text-slate-900 px-6 py-2 rounded-lg font-bold hover:bg-yellow-500 transition-colors flex items-center gap-2 shadow-lg shadow-yellow-100"
                  >
                    {generating ? <Loader2 className="animate-spin" size={18} /> : <Sparkles size={18} />}
                    {t('find_ai_deals')} {user?.city}
                  </button>
                  <button 
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory('All');
                      setFilterStatus('All');
                    }}
                    className="text-slate-500 font-medium text-sm hover:underline mt-2"
                  >
                    Clear all filters
                  </button>
                </div>
              )}
            </div>
          )}
        </main>
      )}

      {/* Footer */}
      <footer className="bg-white border-t border-yellow-100 py-8 mt-auto">
         <div className="max-w-7xl mx-auto px-4 text-center">
            <p className="text-slate-400 text-sm">© 2024 Magnestiq. All rights reserved.</p>
            <button 
              onClick={handleLogout} 
              className="mt-4 text-slate-500 text-sm font-medium hover:text-yellow-600 flex items-center justify-center gap-1 mx-auto"
            >
              <LogOut size={14} /> {t('logout')}
            </button>
         </div>
      </footer>

      {/* Profile Sidebar */}
      <Profile 
        user={user!} 
        isOpen={showProfile} 
        onClose={() => setShowProfile(false)} 
        onUpdate={handleUpdateProfile}
        userLocation={userLocation}
        onRequestLocation={() => requestLocation(false)}
        locationError={locationError}
        locationLoading={locationLoading}
        notificationsEnabled={!!fcmToken}
        onToggleNotifications={async () => { await handleEnableNotifications(); }}
        onLogout={handleLogout}
      />

      {/* Offer Details Modal */}
      {selectedOffer && (
        <OfferDetail 
          offer={selectedOffer} 
          onClose={() => setSelectedOffer(null)} 
          userLocation={userLocation}
        />
      )}
    </div>
  );
};
