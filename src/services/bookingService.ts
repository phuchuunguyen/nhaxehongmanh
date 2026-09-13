/**
 * Booking Service - Quản lý và lưu trữ hồ sơ đặt vé của khách hàng
 * Hỗ trợ lưu trữ cục bộ (LocalStorage) an toàn và đồng bộ thời gian thực
 */

import { BookingRecord, BookingStatus } from '../types';
import { 
  saveBookingToSupabase, 
  fetchBookingsFromSupabase, 
  updateBookingStatusInSupabase, 
  deleteBookingFromSupabase,
  clearAllBookingsFromSupabase,
  isSupabaseConfigured 
} from '../lib/supabase';

const STORAGE_KEY = 'hongmanh_bookings_records';

type BookingSubscriber = (bookings: BookingRecord[]) => void;

class BookingService {
  private bookings: BookingRecord[] = [];
  private subscribers: BookingSubscriber[] = [];

  constructor() {
    this.bookings = this.loadBookings();
    // Tự động đồng bộ và dọn dẹp sạch sẽ dữ liệu mẫu cũ trong LocalStorage
    this.save();
    if (isSupabaseConfigured) {
      this.syncFromCloud();
    }
  }

  private loadBookings(): BookingRecord[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored !== null) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          // Lọc bỏ hoàn toàn các đơn đặt vé mẫu cũ nếu từng tồn tại trong trình duyệt
          return parsed.filter(
            (b) =>
              b &&
              b.id !== 'sample-1' &&
              b.id !== 'sample-2' &&
              b.bookingCode !== 'HM-829140' &&
              b.bookingCode !== 'HM-618294'
          );
        }
      }
    } catch (e) {
      console.error('Lỗi khi đọc danh sách vé từ localStorage:', e);
    }
    return [];
  }

  private save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.bookings));
    } catch (e) {
      console.error('Lỗi khi lưu danh sách vé:', e);
    }
    this.notify();
  }

  private notify() {
    const data = [...this.bookings];
    this.subscribers.forEach((cb) => {
      try {
        cb(data);
      } catch (err) {
        console.error('Error notifying booking subscriber:', err);
      }
    });
  }

  public subscribe(cb: BookingSubscriber): () => void {
    this.subscribers.push(cb);
    cb([...this.bookings]);
    return () => {
      this.subscribers = this.subscribers.filter((s) => s !== cb);
    };
  }

  public getAll(): BookingRecord[] {
    return [...this.bookings];
  }

  /**
   * Lấy danh sách các ghế đã được đặt trong ngày theo tuyến xe
   */
  public getBookedSeats(departureDate: string, origin?: string, destination?: string): string[] {
    if (!departureDate) return [];

    const targetDate = departureDate.split('T')[0];
    const normOrigin = (origin || '').toLowerCase();
    const isGLtoBD = normOrigin.includes('gia lai') || normOrigin.includes('ia grai') || normOrigin.includes('pleiku');
    const isBDtoGL = normOrigin.includes('bình định') || normOrigin.includes('hoài ân') || normOrigin.includes('phù cát') || normOrigin.includes('bồng sơn');

    const activeBookings = this.bookings.filter((b) => {
      if (b.status === 'cancelled') return false;
      const bDate = (b.departureDate || '').split('T')[0];
      if (bDate !== targetDate) return false;

      // Phân tách chiều xe để không nhầm giữa chuyến sáng 05h và trưa 10h
      if (isGLtoBD || isBDtoGL) {
        const bOrigin = (b.origin || '').toLowerCase();
        const bIsGLtoBD = bOrigin.includes('gia lai') || bOrigin.includes('ia grai') || bOrigin.includes('pleiku');
        const bIsBDtoGL = bOrigin.includes('bình định') || bOrigin.includes('hoài ân') || bOrigin.includes('phù cát') || bOrigin.includes('bồng sơn');

        if (isGLtoBD && !bIsGLtoBD) return false;
        if (isBDtoGL && !bIsBDtoGL) return false;
      }

      return true;
    });

    const bookedSet = new Set<string>();
    activeBookings.forEach((b) => {
      (b.selectedSeats || []).forEach((seat) => bookedSet.add(seat));
    });

    return Array.from(bookedSet);
  }

  public addBooking(record: Omit<BookingRecord, 'id' | 'createdAt'>): BookingRecord {
    const newRecord: BookingRecord = {
      ...record,
      id: `booking-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      createdAt: new Date().toISOString(),
    };

    this.bookings = [newRecord, ...this.bookings];
    this.save();

    // Bất đồng bộ lưu lên Cloud Supabase nếu có cấu hình
    if (isSupabaseConfigured) {
      saveBookingToSupabase(newRecord).catch((err) => {
        console.warn('Lỗi lưu vé lên Supabase:', err);
      });
    }

    return newRecord;
  }

  public updateStatus(id: string, status: BookingStatus): void {
    this.bookings = this.bookings.map((b) => (b.id === id ? { ...b, status } : b));
    this.save();

    if (isSupabaseConfigured) {
      updateBookingStatusInSupabase(id, status).catch((err) => {
        console.warn('Lỗi cập nhật trạng thái lên Supabase:', err);
      });
    }
  }

  /**
   * Đồng bộ dữ liệu mới nhất từ Supabase Cloud Database về LocalStorage
   */
  public async syncFromCloud(): Promise<number> {
    if (!isSupabaseConfigured) return 0;
    try {
      const cloudBookings = await fetchBookingsFromSupabase();
      if (cloudBookings && cloudBookings.length > 0) {
        const map = new Map<string, BookingRecord>();
        this.bookings.forEach((b) => map.set(b.id, b));
        cloudBookings.forEach((b) => map.set(b.id, b));

        this.bookings = Array.from(map.values()).sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        this.save();
        return cloudBookings.length;
      }
    } catch (e) {
      console.warn('Không thể đồng bộ bookings từ cloud:', e);
    }
    return 0;
  }

  public updateNotes(id: string, notes: string): void {
    this.bookings = this.bookings.map((b) => (b.id === id ? { ...b, notes } : b));
    this.save();
  }

  public markTelegramNotified(id: string, notified: boolean = true): void {
    this.bookings = this.bookings.map((b) => (b.id === id ? { ...b, telegramNotified: notified } : b));
    this.save();
  }

  public deleteBooking(id: string): void {
    this.bookings = this.bookings.filter((b) => b.id !== id);
    this.save();

    if (isSupabaseConfigured) {
      deleteBookingFromSupabase(id).catch((err) => {
        console.warn('Lỗi xóa vé trên Supabase:', err);
      });
    }
  }

  public clearAllBookings(): void {
    this.bookings = [];
    this.save();

    if (isSupabaseConfigured) {
      clearAllBookingsFromSupabase().catch((err) => {
        console.warn('Lỗi dọn sạch vé trên Supabase:', err);
      });
    }
  }

  public getStats() {
    const total = this.bookings.length;
    const pending = this.bookings.filter((b) => b.status === 'pending').length;
    const confirmed = this.bookings.filter((b) => b.status === 'confirmed').length;
    const completed = this.bookings.filter((b) => b.status === 'completed').length;
    const cancelled = this.bookings.filter((b) => b.status === 'cancelled').length;
    const totalRevenue = this.bookings
      .filter((b) => b.status === 'confirmed' || b.status === 'completed')
      .reduce((sum, b) => sum + b.totalPrice, 0);

    return { total, pending, confirmed, completed, cancelled, totalRevenue };
  }
}

export const bookingService = new BookingService();
