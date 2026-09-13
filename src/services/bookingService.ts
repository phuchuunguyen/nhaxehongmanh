/**
 * Booking Service - Quản lý và lưu trữ hồ sơ đặt vé của khách hàng
 * Hỗ trợ lưu trữ cục bộ (LocalStorage) an toàn và đồng bộ thời gian thực
 */

import { BookingRecord, BookingStatus } from '../types';

const STORAGE_KEY = 'hongmanh_bookings_records';

const SAMPLE_INITIAL_BOOKINGS: BookingRecord[] = [
  {
    id: 'sample-1',
    bookingCode: 'HM-829140',
    customerName: 'Trần Văn Hoàng',
    customerPhone: '0983112233',
    pickupPoint: '32A Nguyễn Trãi, TT. Ia Kha, Ia Grai',
    origin: 'Ia Grai, Gia Lai',
    destination: 'Sân Bay Phù Cát, Bình Định',
    departureDate: new Date().toISOString().split('T')[0],
    selectedSeats: ['VIP-01', 'VIP-02'],
    unitPrice: 160000,
    totalPrice: 320000,
    status: 'pending',
    createdAt: new Date(Date.now() - 35 * 60 * 1000).toISOString(),
    telegramNotified: true,
    notes: 'Khách đi chuyến sáng 05h00, mang 1 vali vừa.',
  },
  {
    id: 'sample-2',
    bookingCode: 'HM-618294',
    customerName: 'Nguyễn Thị Mai Lan',
    customerPhone: '0912445566',
    pickupPoint: 'Đón tại ngã 3 Phù Cát (đối diện bưu điện)',
    origin: 'Hoài Ân, Bình Định',
    destination: 'TP. Pleiku, Gia Lai',
    departureDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    selectedSeats: ['VIP-03'],
    unitPrice: 160000,
    totalPrice: 160000,
    status: 'confirmed',
    createdAt: new Date(Date.now() - 3 * 3600 * 1000).toISOString(),
    telegramNotified: true,
    notes: 'Đã gọi điện chốt giờ đón 10h00.',
  },
];

type BookingSubscriber = (bookings: BookingRecord[]) => void;

class BookingService {
  private bookings: BookingRecord[] = [];
  private subscribers: BookingSubscriber[] = [];

  constructor() {
    this.bookings = this.loadBookings();
  }

  private loadBookings(): BookingRecord[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.error('Lỗi khi đọc danh sách vé từ localStorage:', e);
    }
    return SAMPLE_INITIAL_BOOKINGS;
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

  public addBooking(record: Omit<BookingRecord, 'id' | 'createdAt'>): BookingRecord {
    const newRecord: BookingRecord = {
      ...record,
      id: `booking-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      createdAt: new Date().toISOString(),
    };

    this.bookings = [newRecord, ...this.bookings];
    this.save();
    return newRecord;
  }

  public updateStatus(id: string, status: BookingStatus): void {
    this.bookings = this.bookings.map((b) => (b.id === id ? { ...b, status } : b));
    this.save();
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
