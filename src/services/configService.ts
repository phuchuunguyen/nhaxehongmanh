/**
 * Config Service - Quản lý cài đặt thông tin nhà xe, hotline, giá vé, bến bãi
 * Hỗ trợ cập nhật tức thì (Reactive Subscriber Pattern) và lưu trữ bền vững trong LocalStorage
 */

import { CompanyConfig } from '../types';
import {
  isSupabaseConfigured,
  saveAppConfigToSupabase,
  fetchAppConfigFromSupabase,
} from '../lib/supabase';

export const DEFAULT_COMPANY_CONFIG: CompanyConfig = {
  brandName: 'HỒNG MẠNH',
  subTitle: 'Limousine Gia Lai ⇄ Bình Định',
  licensePlate: '81H-037.61',
  vehicleModel: 'JAC Sunray VIP 2025',
  logoUrl: '/images/logo-hong-manh.png',
  showLogo: true,
  hotline1: '098.152.4444',
  hotline2: '0974.155.455',
  zaloPhone: '0981524444',
  email: 'nhaxehongmanh@gmail.com',
  defaultTicketPrice: 160000,
  morningDepartureTime: '05:00',
  returnDepartureTime: '10:00',
  stationGiaLaiName: 'Bến Ia Grai (Gia Lai)',
  stationGiaLaiAddress: '32A Nguyễn Trãi, TT. Ia Kha, Huyện Ia Grai, Tỉnh Gia Lai',
  stationBinhDinhName: 'Bến Hoài Ân & Phù Cát (Bình Định)',
  stationBinhDinhAddress: 'TT. Tăng Bạt Hổ, Huyện Hoài Ân & Sân bay Phù Cát, Tỉnh Bình Định',
  bannerNotice: 'Tuyến cố định hàng ngày: Ia Grai ⇄ Pleiku ⇄ Phù Cát ⇄ Bồng Sơn ⇄ Hoài Ân. Xuất bến 05h00 & 10h00.',
  enableTelegramNotify: true,
  telegramBotToken: '',
  telegramChatId: '',
  // Thông tin tài khoản ngân hàng chuyển khoản VietQR / QR Riêng
  qrType: 'vietqr',
  customQrUrl: '',
  bankId: 'MB',
  bankAccountNumber: '0981524444',
  bankAccountName: 'NHA XE HONG MANH',
  bankName: 'MBBank (Ngân hàng TMCP Quân đội)',
};

const STORAGE_KEY = 'hongmanh_company_config';

type ConfigSubscriber = (config: CompanyConfig) => void;

class ConfigService {
  private config: CompanyConfig;
  private subscribers: ConfigSubscriber[] = [];

  constructor() {
    this.config = this.loadInitialConfig();
    if (isSupabaseConfigured) {
      this.syncFromCloud();
    }
  }

  public async syncFromCloud(): Promise<void> {
    if (!isSupabaseConfigured) return;
    try {
      const cloudConfig = await fetchAppConfigFromSupabase<CompanyConfig>('company_config');
      if (cloudConfig) {
        this.config = {
          ...DEFAULT_COMPANY_CONFIG,
          ...cloudConfig,
        };
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(this.config));
        } catch (e) {}
        this.notify();
      }
    } catch (err) {
      console.warn('Lỗi fetch company_config từ Supabase:', err);
    }
  }

  private loadInitialConfig(): CompanyConfig {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        return {
          ...DEFAULT_COMPANY_CONFIG,
          ...parsed,
          logoUrl: parsed.logoUrl !== undefined ? parsed.logoUrl : DEFAULT_COMPANY_CONFIG.logoUrl,
          showLogo: parsed.showLogo !== undefined ? parsed.showLogo : DEFAULT_COMPANY_CONFIG.showLogo,
        };
      }
    } catch (e) {
      console.error('Lỗi khi đọc config từ localStorage:', e);
    }
    return { ...DEFAULT_COMPANY_CONFIG };
  }

  private saveConfig() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.config));
    } catch (e) {
      console.error('Lỗi khi lưu config vào localStorage:', e);
    }
    this.notify();

    if (isSupabaseConfigured) {
      saveAppConfigToSupabase('company_config', this.config).catch((err) => {
        console.warn('Lỗi lưu company_config lên Supabase:', err);
      });
    }
  }

  private notify() {
    const current = { ...this.config };
    this.subscribers.forEach((cb) => {
      try {
        cb(current);
      } catch (err) {
        console.error('Error notifying subscriber:', err);
      }
    });
  }

  public getConfig(): CompanyConfig {
    return { ...this.config };
  }

  public updateConfig(updates: Partial<CompanyConfig>): CompanyConfig {
    this.config = { ...this.config, ...updates };
    this.saveConfig();
    return { ...this.config };
  }

  public resetDefaultConfig(): CompanyConfig {
    this.config = { ...DEFAULT_COMPANY_CONFIG };
    this.saveConfig();
    return { ...this.config };
  }

  public subscribe(callback: ConfigSubscriber): () => void {
    this.subscribers.push(callback);
    callback({ ...this.config });
    return () => {
      this.subscribers = this.subscribers.filter((cb) => cb !== callback);
    };
  }
}

export const configService = new ConfigService();
