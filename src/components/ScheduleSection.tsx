import React, { useState, useEffect } from 'react';
import { RouteSchedule, RouteStop } from '../types';
import { routeService } from '../services/routeService';
import { configService } from '../services/configService';
import { 
  Clock, 
  MapPin, 
  Bus, 
  ArrowRight, 
  Phone, 
  CheckCircle2, 
  Navigation,
  Sparkles,
  Plane,
  ChevronRight
} from 'lucide-react';

interface ScheduleSectionProps {
  onSelectRoute: (route: RouteSchedule) => void;
}

export const ScheduleSection: React.FC<ScheduleSectionProps> = ({ onSelectRoute }) => {
  const [routes, setRoutes] = useState<RouteSchedule[]>(routeService.getAllRoutes());
  const [stops, setStops] = useState<RouteStop[]>(routeService.getAllStops());
  const [config, setConfig] = useState(configService.getConfig());
  const [filterType, setFilterType] = useState<'all' | 'popular'>('all');

  useEffect(() => {
    const unsubRoute = routeService.subscribe((updatedRoutes, updatedStops) => {
      setRoutes(updatedRoutes);
      setStops(updatedStops);
    });
    const unsubConfig = configService.subscribe((updatedConfig) => {
      setConfig(updatedConfig);
    });
    return () => {
      unsubRoute();
      unsubConfig();
    };
  }, []);

  const filteredRoutes = filterType === 'popular'
    ? routes.filter((r) => r.isPopular)
    : routes;

  return (
    <section id="schedule" className="py-20 lg:py-24 bg-[#0a0e17] text-white border-b border-white/[0.08] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-bold uppercase tracking-wider mb-3">
              <Bus className="w-3.5 h-3.5" />
              <span>Lịch trình & Giá vé niêm yết</span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight">
              Tuyến Xe Cố Định & Giờ Xuất Bến
            </h2>
            <p className="text-slate-400 text-sm mt-1 max-w-xl">
              Cam kết xuất bến đúng giờ 100%, không bắt khách dọc đường, đón trả tận nhà chu đáo.
            </p>
          </div>

          {/* Tab Filter */}
          <div className="flex items-center gap-1.5 self-start md:self-auto bg-[#111726] p-1 rounded-xl border border-white/[0.08]">
            <button
              onClick={() => setFilterType('all')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                filterType === 'all'
                  ? 'bg-amber-400 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Tất cả tuyến ({routes.length})
            </button>
            <button
              onClick={() => setFilterType('popular')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                filterType === 'popular'
                  ? 'bg-amber-400 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Tuyến chính
            </button>
          </div>
        </div>

        {/* Lộ Trình Điểm Dừng Trực Quan Dọc QL19 */}
        <div className="mb-12 p-6 rounded-3xl bg-[#111726]/60 border border-white/[0.08] shadow-xl backdrop-blur-md">
          <div className="flex items-center justify-between gap-4 mb-4 pb-3 border-b border-white/[0.06]">
            <div className="flex items-center gap-2">
              <Navigation className="w-4 h-4 text-amber-400" />
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-200">
                Sơ đồ hành trình di chuyển dọc Quốc Lộ 19 (Chiều đi 05h00 • Chiều về 10h00)
              </span>
            </div>
            <span className="text-[11px] text-amber-400/90 font-medium hidden sm:inline">
              Đón trả tận nhà • Nhận gửi hàng nhanh
            </span>
          </div>

          {/* Timeline các điểm dừng */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {stops.map((stop, idx) => (
              <div
                key={stop.id || idx}
                className="p-3 rounded-2xl bg-white/[0.02] border border-white/[0.06] hover:border-amber-400/40 hover:bg-white/[0.04] transition-all relative group"
              >
                <div className="flex items-center justify-between text-[11px] font-bold text-amber-400 mb-1">
                  <span>{stop.time}</span>
                  <span className="text-[10px] text-slate-500 font-mono">#{idx + 1}</span>
                </div>
                <div className="text-xs font-black text-white group-hover:text-amber-300 transition-colors">
                  {stop.name}
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5 line-clamp-1">
                  {stop.note}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Danh Sách Thẻ Tuyến Xe Hiện Đại */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredRoutes.map((route) => (
            <div
              key={route.id}
              className="rounded-3xl bg-[#111726]/80 border border-white/[0.08] hover:border-amber-400/50 p-6 shadow-xl hover:shadow-2xl hover:shadow-amber-500/5 transition-all duration-300 flex flex-col justify-between group"
            >
              <div>
                {/* Header card */}
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="text-xs font-bold px-3 py-1 rounded-xl bg-white/[0.05] border border-white/[0.08] text-slate-300 flex items-center gap-1.5">
                    <Bus className="w-3.5 h-3.5 text-amber-400" />
                    <span>{route.busType}</span>
                  </span>
                  {route.isPopular && (
                    <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      Tuyến chính
                    </span>
                  )}
                </div>

                {/* Điểm đi & Điểm đến */}
                <div className="space-y-3 py-1">
                  <div className="flex items-start gap-3">
                    <div className="w-3 h-3 rounded-full bg-amber-400 mt-1 shrink-0 ring-4 ring-amber-400/20" />
                    <div>
                      <div className="text-[11px] text-slate-400 font-medium">Điểm khởi hành:</div>
                      <div className="text-sm font-bold text-white">{route.origin}</div>
                    </div>
                  </div>

                  <div className="ml-1.5 pl-4 border-l-2 border-dashed border-white/[0.12] text-xs text-slate-400 py-1 flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-amber-400/80" />
                    <span>{route.distance} • Thời gian: {route.duration}</span>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-3 h-3 rounded-full bg-orange-400 mt-1 shrink-0 ring-4 ring-orange-400/20" />
                    <div>
                      <div className="text-[11px] text-slate-400 font-medium">Điểm đến:</div>
                      <div className="text-sm font-bold text-white">{route.destination}</div>
                    </div>
                  </div>
                </div>

                {/* Giờ xuất bến */}
                <div className="mt-5 pt-4 border-t border-white/[0.08]">
                  <div className="text-xs font-bold text-slate-300 mb-2 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-amber-400" />
                    <span>Lịch xuất bến cố định:</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {route.departureTimes.map((time, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 rounded-xl bg-white/[0.04] border border-white/[0.08] text-xs font-semibold text-slate-200"
                      >
                        {time}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Tiện ích chuẩn SEO & Điểm đón trả tận nơi */}
                <div className="mt-4 pt-3 border-t border-white/[0.06] space-y-2">
                  <div className="text-[11px] text-slate-300 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>Đón trả tận nhà tại Ia Grai, Pleiku, Phù Cát, Bồng Sơn, Hoài Ân.</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <span className="text-[10px] px-2 py-0.5 rounded-md bg-white/[0.04] text-slate-300 border border-white/[0.06]">
                      Nước suối & Khăn lạnh
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-md bg-white/[0.04] text-slate-300 border border-white/[0.06]">
                      Wifi 5G & Cổng sạc
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-md bg-white/[0.04] text-slate-300 border border-white/[0.06]">
                      Ghế ngả VIP massage
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-md bg-white/[0.04] text-slate-300 border border-white/[0.06]">
                      Trần LED sao 3D
                    </span>
                  </div>
                </div>
              </div>

              {/* Footer card */}
              <div className="mt-6 pt-4 border-t border-white/[0.08] flex items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] text-slate-400 block">Giá vé niêm yết</span>
                  <span className="text-2xl font-black text-amber-400 tracking-tight">
                    {route.price.toLocaleString('vi-VN')}
                    <span className="text-xs font-normal text-slate-400 ml-1">đ/vé</span>
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={`tel:${config.hotline1.replace(/[^0-9]/g, '')}`}
                    className="p-2.5 rounded-xl text-slate-300 hover:text-white bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] transition-colors"
                    title={`Gọi hotline ${config.hotline1} đặt chuyến`}
                  >
                    <Phone className="w-4 h-4 text-amber-400" />
                  </a>

                  <button
                    id={`btn-book-route-${route.id}`}
                    onClick={() => onSelectRoute(route)}
                    className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold text-slate-950 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 transition-all flex items-center gap-1.5 shadow-lg shadow-amber-500/20 cursor-pointer transform group-hover:scale-102"
                  >
                    <span>Đặt Chuyến</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

            </div>
          ))}
        </div>

        {/* Banner Hợp Đồng Xe Trọn Tuyến Sang Trọng */}
        <div className="mt-12 rounded-3xl bg-gradient-to-r from-[#111726] via-[#161f33] to-[#111726] border border-amber-500/30 p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-2xl">
          <div className="flex items-center gap-4 text-left">
            <div className="w-12 h-12 rounded-2xl bg-amber-400/20 text-amber-400 border border-amber-500/30 flex items-center justify-center shrink-0">
              <Bus className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-base sm:text-lg font-black text-white">Quý Khách Cần Bao Toàn Xe Hoặc Thuê Hợp Đồng?</h4>
              <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
                Phục vụ du lịch, đám cưới, công tác, đưa đón tận sảnh ga sân bay Phù Cát trọn gói theo lịch đoàn.
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-3 shrink-0">
            <a
              href={`tel:${config.hotline1.replace(/[^0-9]/g, '')}`}
              className="px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs sm:text-sm transition-all flex items-center gap-2 shadow-lg shadow-amber-500/25"
            >
              <Phone className="w-4 h-4" />
              <span>Hotline Hợp Đồng: {config.hotline1}</span>
            </a>
          </div>
        </div>

      </div>
    </section>
  );
};
