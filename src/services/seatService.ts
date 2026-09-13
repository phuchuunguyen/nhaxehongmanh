/**
 * Seat Service - Quản lý cấu hình sơ đồ ghế xe khách 16 chỗ
 * Hỗ trợ Thêm, Sửa, Xóa, Khóa bảo trì và Khôi phục mặc định 16 ghế
 */

import { VehicleSeat, SeatMapConfig } from '../types';
import {
  isSupabaseConfigured,
  saveAppConfigToSupabase,
  fetchAppConfigFromSupabase,
} from '../lib/supabase';

const STORAGE_KEY = 'hongmanh_seat_map_config';

export const DEFAULT_16_SEATS: VehicleSeat[] = [
  { id: 'VIP-01', name: 'Ghế 01 (Cửa lên xuống)', label: 'VIP-01', row: 'Hàng 1' },
  { id: 'VIP-02', name: 'Ghế 02 (Cạnh cửa)', label: 'VIP-02', row: 'Hàng 1' },
  { id: 'VIP-03', name: 'Ghế 03 (Khoang đầu)', label: 'VIP-03', row: 'Hàng 1' },
  { id: 'VIP-04', name: 'Ghế 04 (Khoang đầu)', label: 'VIP-04', row: 'Hàng 1' },
  { id: 'VIP-05', name: 'Ghế 05 (Khoang giữa)', label: 'VIP-05', row: 'Hàng 2' },
  { id: 'VIP-06', name: 'Ghế 06 (Khoang giữa)', label: 'VIP-06', row: 'Hàng 2' },
  { id: 'VIP-07', name: 'Ghế 07 (Khoang giữa)', label: 'VIP-07', row: 'Hàng 2' },
  { id: 'VIP-08', name: 'Ghế 08 (Khoang giữa)', label: 'VIP-08', row: 'Hàng 2' },
  { id: 'VIP-09', name: 'Ghế 09 (Khoang giữa)', label: 'VIP-09', row: 'Hàng 3' },
  { id: 'VIP-10', name: 'Ghế 10 (Khoang giữa)', label: 'VIP-10', row: 'Hàng 3' },
  { id: 'VIP-11', name: 'Ghế 11 (Khoang sau)', label: 'VIP-11', row: 'Hàng 3' },
  { id: 'VIP-12', name: 'Ghế 12 (Khoang sau)', label: 'VIP-12', row: 'Hàng 3' },
  { id: 'VIP-13', name: 'Ghế 13 (Hàng cuối)', label: 'VIP-13', row: 'Hàng 4' },
  { id: 'VIP-14', name: 'Ghế 14 (Hàng cuối)', label: 'VIP-14', row: 'Hàng 4' },
  { id: 'VIP-15', name: 'Ghế 15 (Hàng cuối)', label: 'VIP-15', row: 'Hàng 4' },
  { id: 'VIP-16', name: 'Ghế 16 (Hàng cuối)', label: 'VIP-16', row: 'Hàng 4' },
];

export const DEFAULT_SEAT_MAP_CONFIG: SeatMapConfig = {
  title: 'Sơ Đồ Ghế Xe VIP 16 Chỗ Limousine',
  subtitle: 'Biển số 81H-037.61',
  driverCabinLabel: 'Buồng lái tài xế & Cửa kính trước',
  doorLabel: 'Cửa lên xuống',
  columns: 4,
  seats: DEFAULT_16_SEATS,
};

type SeatSubscriber = (config: SeatMapConfig) => void;

class SeatService {
  private config: SeatMapConfig;
  private subscribers: SeatSubscriber[] = [];

  constructor() {
    this.config = this.loadConfig();
    if (isSupabaseConfigured) {
      this.syncFromCloud();
    }
  }

  public async syncFromCloud(): Promise<void> {
    if (!isSupabaseConfigured) return;
    try {
      const cloudSeats = await fetchAppConfigFromSupabase<SeatMapConfig>('seat_map');
      if (cloudSeats && Array.isArray(cloudSeats.seats) && cloudSeats.seats.length > 0) {
        this.config = {
          ...DEFAULT_SEAT_MAP_CONFIG,
          ...cloudSeats,
          seats: cloudSeats.seats,
        };
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(this.config));
        } catch (e) {}
        this.notify();
      }
    } catch (err) {
      console.warn('Lỗi fetch seat_map từ Supabase:', err);
    }
  }

  private loadConfig(): SeatMapConfig {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed && Array.isArray(parsed.seats) && parsed.seats.length > 0) {
          return {
            ...DEFAULT_SEAT_MAP_CONFIG,
            ...parsed,
            seats: parsed.seats,
          };
        }
      }
    } catch (e) {
      console.error('Lỗi khi đọc cấu hình sơ đồ ghế từ localStorage:', e);
    }
    return { ...DEFAULT_SEAT_MAP_CONFIG };
  }

  private save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.config));
    } catch (e) {
      console.error('Lỗi khi lưu cấu hình sơ đồ ghế:', e);
    }
    this.notify();

    if (isSupabaseConfigured) {
      saveAppConfigToSupabase('seat_map', this.config).catch((err) => {
        console.warn('Lỗi lưu seat_map lên Supabase:', err);
      });
    }
  }

  private notify() {
    const data = { ...this.config, seats: [...this.config.seats] };
    this.subscribers.forEach((cb) => {
      try {
        cb(data);
      } catch (err) {
        console.error('Error notifying seat subscriber:', err);
      }
    });
  }

  public subscribe(cb: SeatSubscriber): () => void {
    this.subscribers.push(cb);
    cb({ ...this.config, seats: [...this.config.seats] });
    return () => {
      this.subscribers = this.subscribers.filter((s) => s !== cb);
    };
  }

  public getSeatConfig(): SeatMapConfig {
    return { ...this.config, seats: [...this.config.seats] };
  }

  public updateGeneralInfo(info: Partial<Omit<SeatMapConfig, 'seats'>>): void {
    this.config = {
      ...this.config,
      ...info,
    };
    this.save();
  }

  public addSeat(newSeat: VehicleSeat): boolean {
    const cleanId = newSeat.id.trim().toUpperCase();
    if (!cleanId) return false;

    // Kiểm tra trùng ID
    if (this.config.seats.some((s) => s.id.toUpperCase() === cleanId)) {
      return false;
    }

    const seat: VehicleSeat = {
      ...newSeat,
      id: cleanId,
      name: newSeat.name.trim() || `Ghế ${cleanId}`,
      label: newSeat.label?.trim() || cleanId,
      isMaintenance: Boolean(newSeat.isMaintenance),
    };

    this.config.seats = [...this.config.seats, seat];
    this.save();
    return true;
  }

  public updateSeat(id: string, updated: Partial<VehicleSeat>): boolean {
    const index = this.config.seats.findIndex((s) => s.id === id);
    if (index === -1) return false;

    const current = this.config.seats[index];
    const newId = updated.id ? updated.id.trim().toUpperCase() : current.id;

    // Nếu đổi ID thì kiểm tra trùng với ghế khác
    if (newId !== current.id && this.config.seats.some((s) => s.id.toUpperCase() === newId)) {
      return false;
    }

    const newSeats = [...this.config.seats];
    newSeats[index] = {
      ...current,
      ...updated,
      id: newId,
      name: updated.name !== undefined ? updated.name.trim() : current.name,
      label: updated.label !== undefined ? updated.label?.trim() : current.label,
    };

    this.config.seats = newSeats;
    this.save();
    return true;
  }

  public toggleMaintenance(id: string): void {
    this.config.seats = this.config.seats.map((s) =>
      s.id === id ? { ...s, isMaintenance: !s.isMaintenance } : s
    );
    this.save();
  }

  public deleteSeat(id: string): void {
    this.config.seats = this.config.seats.filter((s) => s.id !== id);
    this.save();
  }

  public resetToDefault(): SeatMapConfig {
    this.config = {
      ...DEFAULT_SEAT_MAP_CONFIG,
      seats: [...DEFAULT_16_SEATS],
    };
    this.save();
    return this.getSeatConfig();
  }
}

export const seatService = new SeatService();
