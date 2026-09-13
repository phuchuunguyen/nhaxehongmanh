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
  active?: boolean;
}

export interface RouteStop {
  id: string;
  name: string;
  time: string;
  note: string;
}

export interface CompanyConfig {
  brandName: string;
  subTitle: string;
  licensePlate: string;
  vehicleModel: string;
  // Quản lý Logo thương hiệu (Thêm, Sửa, Xóa)
  logoUrl?: string;
  showLogo?: boolean;
  hotline1: string;
  hotline2: string;
  zaloPhone: string;
  email: string;
  defaultTicketPrice: number;
  morningDepartureTime: string; // e.g. "05:00"
  returnDepartureTime: string;  // e.g. "10:00"
  stationGiaLaiName: string;
  stationGiaLaiAddress: string;
  stationBinhDinhName: string;
  stationBinhDinhAddress: string;
  bannerNotice: string;
  // Cấu hình thông báo Telegram tự động
  enableTelegramNotify?: boolean;
  telegramBotToken?: string;
  telegramChatId?: string;
  // Cấu hình thanh toán chuyển khoản VietQR / QR Riêng
  qrType?: 'vietqr' | 'custom';
  customQrUrl?: string;
  bankId?: string;
  bankAccountNumber?: string;
  bankAccountName?: string;
  bankName?: string;
}

export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export interface BookingRecord {
  id: string;
  bookingCode: string;
  customerName: string;
  customerPhone: string;
  pickupPoint?: string;
  origin: string;
  destination: string;
  departureDate: string;
  selectedSeats: string[];
  unitPrice: number;
  totalPrice: number;
  status: BookingStatus;
  createdAt: string;
  telegramNotified?: boolean;
  notes?: string;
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

export interface SectionVisibility {
  hero: boolean;
  schedule: boolean;
  cargo: boolean;
  features: boolean;
  maps: boolean;
  gallery: boolean;
  about: boolean;
  testimonials: boolean;
  floatingActions: boolean;
}

export interface HeroExperienceItem {
  id: string;
  tabLabel: string;
  title: string;
  tag: string;
  url: string;
}

export interface HeroVehicleStat {
  label: string;
  value: string;
  highlight?: boolean;
}

export interface LandingHeroContent {
  badgeText: string;
  mainHeading: string;
  subHeading: string;
  highlightTags: string[];
  experienceTitle?: string;
  experienceShowcase?: HeroExperienceItem[];
  vehicleStats?: HeroVehicleStat[];
}

export interface LandingFeatureItem {
  id: string;
  title: string;
  desc: string;
  tag: string;
  iconType?: string;
}

export interface LandingCargoRate {
  id: string;
  type: string;
  time: string;
  price: string;
  desc: string;
  highlight: string;
}

export interface LandingStatItem {
  id: string;
  value: string;
  label: string;
  subLabel?: string;
}

export interface LandingAboutHighlight {
  id: string;
  title: string;
  desc: string;
}

export interface LandingAboutContent {
  badge: string;
  title: string;
  description1: string;
  description2: string;
  stats: LandingStatItem[];
  highlights: LandingAboutHighlight[];
}

export interface LandingReviewItem {
  id: string;
  name: string;
  title: string;
  route: string;
  initials: string;
  rating: number;
  content: string;
  date: string;
}

export type LandingTestimonial = LandingReviewItem;

export interface LandingContent {
  visibility: SectionVisibility;
  hero: LandingHeroContent;
  features: LandingFeatureItem[];
  cargoRates: LandingCargoRate[];
  about: LandingAboutContent;
  testimonials: LandingReviewItem[];
}

export interface VehicleSeat {
  id: string; // e.g. 'VIP-01'
  name: string; // e.g. 'Ghế 01 (Cửa lên xuống)'
  label?: string; // e.g. 'VIP-01'
  row?: string; // e.g. 'Hàng 1'
  isMaintenance?: boolean; // Khóa bảo trì
  priceOffset?: number; // Phụ thu nếu có
}

export interface SeatMapConfig {
  title: string;
  subtitle?: string;
  driverCabinLabel?: string;
  doorLabel?: string;
  columns: number;
  seats: VehicleSeat[];
}
