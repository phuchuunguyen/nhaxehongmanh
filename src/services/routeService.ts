/**
 * Route Service - Quản lý Tuyến xe, Giờ xuất bến, Giá vé & Điểm dừng Quốc Lộ 19
 * Hỗ trợ lưu trữ bền vững (Local Persistence) và cập nhật thời gian thực (Subscriber)
 */

import { RouteSchedule, RouteStop } from '../types';

export const DEFAULT_ROUTES: RouteSchedule[] = [
  {
    id: 'route-gl-bd-main',
    origin: 'Ia Grai, Gia Lai (32A Nguyễn Trãi - TT. Ia Kha)',
    destination: 'Hoài Ân, Bình Định (Bồng Sơn, Phù Mỹ, Bình Dương)',
    departureTimes: ['05:00 (Chiều đi Gia Lai)', '10:00 (Chiều về Hoài Ân)'],
    duration: '3h45 phút',
    busType: 'Limousine VIP JAC Sunray 81H-037.61',
    price: 160000,
    availableSeats: 9,
    isPopular: true,
    distance: '190 km (Qua QL19 - Đak Pơ, An Khê)',
    active: true,
  },
  {
    id: 'route-gl-phucat',
    origin: 'Ia Grai / TP. Pleiku (Gia Lai)',
    destination: 'Sân Bay Phù Cát (Bình Định)',
    departureTimes: ['05:00 (Kịp chuyến bay sáng)', '08:30', '13:00'],
    duration: '3h15 phút',
    busType: 'Limousine VIP Đưa Đón Sân Bay',
    price: 180000,
    availableSeats: 6,
    isPopular: true,
    distance: '170 km (Đón trả tận sảnh ga bay)',
    active: true,
  },
  {
    id: 'route-gl-bongson',
    origin: 'Ia Grai, Gia Lai (Trung tâm TT. Ia Kha)',
    destination: 'Bồng Sơn & Phù Mỹ (Bình Định)',
    departureTimes: ['05:00', '10:00'],
    duration: '3h30 phút',
    busType: 'Limousine VIP Đời Mới 2025',
    price: 160000,
    availableSeats: 8,
    isPopular: true,
    distance: '185 km (Đón trả tận nhà)',
    active: true,
  },
  {
    id: 'route-gl-tour',
    origin: 'Gia Lai ⇄ Bình Định (Đón tận nơi theo yêu cầu)',
    destination: 'Bao Trọn Chuyến Tour / Đám Cưới / Đi Viện',
    departureTimes: ['Khởi hành linh hoạt theo lịch đoàn'],
    duration: 'Toàn thời gian',
    busType: 'Xe Hợp Đồng Bao Chuyến Limousine VIP',
    price: 1500000,
    availableSeats: 16,
    distance: 'Phục vụ tham quan du lịch, công tác trọn gói',
    active: true,
  }
];

export const DEFAULT_STOPS: RouteStop[] = [
  { id: 'stop-1', name: 'Ia Kha (Ia Grai)', time: '05:00', note: 'Bến 32A Nguyễn Trãi' },
  { id: 'stop-2', name: 'TP. Pleiku', time: '05:30', note: 'Đón tận nhà nội ô' },
  { id: 'stop-3', name: 'Đak Pơ & An Khê', time: '06:45', note: 'Dọc Quốc Lộ 19' },
  { id: 'stop-4', name: 'Đèo An Khê', time: '07:15', note: 'Trạm dừng chân ẩm thực' },
  { id: 'stop-5', name: 'Sân Bay Phù Cát', time: '08:00', note: 'Sảnh ga đến & đi' },
  { id: 'stop-6', name: 'Bồng Sơn / Phù Mỹ', time: '08:45', note: 'Trả tận nơi' },
  { id: 'stop-7', name: 'Hoài Ân', time: '09:15', note: 'Bến đón trả trung tâm' },
];

const ROUTES_KEY = 'hongmanh_routes_data';
const STOPS_KEY = 'hongmanh_route_stops';

type RouteListener = (routes: RouteSchedule[], stops: RouteStop[]) => void;

class RouteService {
  private routes: RouteSchedule[] = [];
  private stops: RouteStop[] = [];
  private listeners: RouteListener[] = [];

  constructor() {
    this.routes = this.loadRoutes();
    this.stops = this.loadStops();
  }

  private loadRoutes(): RouteSchedule[] {
    try {
      const stored = localStorage.getItem(ROUTES_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.error('Lỗi khi đọc routes từ localStorage:', e);
    }
    return [...DEFAULT_ROUTES];
  }

  private loadStops(): RouteStop[] {
    try {
      const stored = localStorage.getItem(STOPS_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.error('Lỗi khi đọc stops từ localStorage:', e);
    }
    return [...DEFAULT_STOPS];
  }

  private saveRoutes() {
    try {
      localStorage.setItem(ROUTES_KEY, JSON.stringify(this.routes));
    } catch (e) {
      console.error('Lỗi khi lưu routes vào localStorage:', e);
    }
    this.notify();
  }

  private saveStops() {
    try {
      localStorage.setItem(STOPS_KEY, JSON.stringify(this.stops));
    } catch (e) {
      console.error('Lỗi khi lưu stops vào localStorage:', e);
    }
    this.notify();
  }

  private notify() {
    const r = [...this.routes];
    const s = [...this.stops];
    this.listeners.forEach((fn) => {
      try {
        fn(r, s);
      } catch (err) {
        console.error('Error notifying route listener:', err);
      }
    });
  }

  // --- CRUD ROUTES ---
  public getAllRoutes(): RouteSchedule[] {
    return [...this.routes];
  }

  public addRoute(newRoute: Omit<RouteSchedule, 'id'>): RouteSchedule {
    const created: RouteSchedule = {
      ...newRoute,
      id: `route-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      active: newRoute.active !== undefined ? newRoute.active : true,
    };
    this.routes = [created, ...this.routes];
    this.saveRoutes();
    return created;
  }

  public updateRoute(id: string, updates: Partial<RouteSchedule>): RouteSchedule | null {
    const index = this.routes.findIndex((r) => r.id === id);
    if (index === -1) return null;

    this.routes[index] = { ...this.routes[index], ...updates };
    this.saveRoutes();
    return this.routes[index];
  }

  public deleteRoute(id: string): boolean {
    const initialLen = this.routes.length;
    this.routes = this.routes.filter((r) => r.id !== id);
    if (this.routes.length !== initialLen) {
      this.saveRoutes();
      return true;
    }
    return false;
  }

  public resetDefaultRoutes(): RouteSchedule[] {
    this.routes = [...DEFAULT_ROUTES];
    this.saveRoutes();
    return [...this.routes];
  }

  // --- CRUD STOPS ---
  public getAllStops(): RouteStop[] {
    return [...this.stops];
  }

  public addStop(newStop: Omit<RouteStop, 'id'>): RouteStop {
    const created: RouteStop = {
      ...newStop,
      id: `stop-${Date.now()}`,
    };
    this.stops = [...this.stops, created];
    this.saveStops();
    return created;
  }

  public updateStop(id: string, updates: Partial<RouteStop>): RouteStop | null {
    const index = this.stops.findIndex((s) => s.id === id);
    if (index === -1) return null;

    this.stops[index] = { ...this.stops[index], ...updates };
    this.saveStops();
    return this.stops[index];
  }

  public deleteStop(id: string): boolean {
    const initialLen = this.stops.length;
    this.stops = this.stops.filter((s) => s.id !== id);
    if (this.stops.length !== initialLen) {
      this.saveStops();
      return true;
    }
    return false;
  }

  public resetDefaultStops(): RouteStop[] {
    this.stops = [...DEFAULT_STOPS];
    this.saveStops();
    return [...this.stops];
  }

  // --- SUBSCRIBE ---
  public subscribe(callback: RouteListener): () => void {
    this.listeners.push(callback);
    callback([...this.routes], [...this.stops]);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== callback);
    };
  }
}

export const routeService = new RouteService();
