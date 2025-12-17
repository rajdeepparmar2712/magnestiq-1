
export type OfferCategory = 'Food' | 'Fashion' | 'Electronics' | 'Other';

export type UserRole = 'CUSTOMER' | 'BUSINESS';

export interface UserProfile {
  name: string;
  phone: string;
  city: string;
  avatarUrl?: string;
  location?: string;
  role: UserRole;
  businessName?: string; // Optional, specific for business users
  language?: string;
}

export interface Offer {
  id: string;
  title: string;
  shopName: string;
  description: string;
  imageUrl: string;
  additionalImages?: string[];
  discountPercentage: number;
  price: number;
  startsAt?: Date; // Added for scheduling
  expiresAt: Date; // Timestamp
  phoneNumber: string;
  address: string;
  websiteUrl?: string;
  category: OfferCategory;
  latitude?: number;
  longitude?: number;
  averageRating?: number;
  reviewCount?: number;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  timestamp: number;
  read: boolean;
  type: 'OFFER' | 'SYSTEM';
  offerId?: string;
}

export enum AppView {
  LOGIN = 'LOGIN',
  DASHBOARD = 'DASHBOARD',
}
