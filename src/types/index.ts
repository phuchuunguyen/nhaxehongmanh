/**
 * Type definitions for Nhà Xe Hồng Mạnh Application
 */

export type ImageCategory = 'all' | 'fleet' | 'interior' | 'journey' | 'station';

export interface GalleryImage {
  id: string;
  url: string;
  title: string;
  caption?: string;
  category: 'fleet' | 'interior' | 'journey' | 'station';
  createdAt: string;
  uploadedBy?: string;
  isFeatured?: boolean;
}

export interface RouteSchedule {
  id: string;
  origin: string;
  destination: string;
  departureTimes: string[];
  duration: string;
  busType: string;
  price: number;
  availableSeats: number;
  isPopular?: boolean;
  distance: string;
}

export interface BookingSearchQuery {
  origin: string;
  destination: string;
  departureDate: string;
  busType: string;
  passengers: number;
}

export interface StationLocation {
  city: string;
  name: string;
  address: string;
  hotline: string;
  mapUrl?: string;
}

export interface AdminUser {
  username: string;
  role: 'admin' | 'editor';
  token: string;
  name: string;
}
