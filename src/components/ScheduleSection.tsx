import React, { useState } from 'react';
import { RouteSchedule } from '../types';
import { Clock, MapPin, Bus, Tag, ShieldCheck, ArrowRight, Check } from 'lucide-react';

interface ScheduleSectionProps {
  onSelectRoute: (route: RouteSchedule) => void;
}

export const POPULAR_ROUTES: RouteSchedule[] = [
  {
    id: 'route-hn-nd',
    origin: 'Hà Nội (Mỹ Đình, Giáp Bát)',
    destination: 'Nam Định (TP. Nam Định, Giao Thủy, Hải Hậu)',
    departureTimes: ['06:00', '08:30', '11:00', '13:30', '15:30', '17:30', '19:30', '21:00'],
    duration: '1h30 phút - 2h',
    busType: 'Limousine 22 Phòng VIP & Giường nằm 34 phòng',
    price: 150000,
    availableSeats: 8,
    isPopular: true,
    distance: '95 km (Cao tốc Hà Nội - Ninh Bình)',
  },
  {
    id: 'route-hn-na',
    origin: 'Hà Nội (Nước Ngầm, Mỹ Đình)',
    destination: 'Nghệ An (TP. Vinh, Diễn Châu, Cửa Lò)',
    departureTimes: ['07:30', '10:00', '14:00', '19:00', '21:30', '22:30'],
    duration: '4h30 phút',
    busType: 'Limousine 22 Cabin Cung Điện Di Động',
    price: 280000,
    availableSeats: 12,
    isPopular: true,
    distance: '290 km (Cao tốc Bắc Nam)',
  },
  {
    id: 'route-hn-th',
    origin: 'Hà Nội (Giáp Bát, Mỹ Đình)',
    destination: 'Thanh Hóa (TP. Thanh Hóa, Sầm Sơn, Bỉm Sơn)',
    departureTimes: ['06:30', '09:00', '12:30', '15:00', '17:00', '18:30', '20:30'],
    duration: '2h15 phút',
    busType: 'Limousine Giường Phòng VIP Massage',
    price: 200000,
    availableSeats: 15,
    distance: '150 km (Cao tốc Mai Sơn)',
  },
  {
    id: 'route-hn-dn',
    origin: 'Hà Nội (Bến xe Nước Ngầm)',
    destination: 'Đà Nẵng (Bến xe Trung Tâm Đà Nẵng)',
    departureTimes: ['16:00', '17:30', '18:30'],
    duration: '11h30 phút',
    busType: 'Limousine 22 Phòng Cung Điện 5 Sao Xuyên Đêm',
    price: 450000,
    availableSeats: 6,
    isPopular: true,
    distance: '760 km',
  },
  {
    id: 'route-hn-tb',
    origin: 'Hà Nội (Mỹ Đình, Giáp Bát)',
    destination: 'Thái Bình (TP. Thái Bình, Tiền Hải, Diêm Điền)',
    departureTimes: ['06:30', '09:30', '12:00', '14:30', '16:30', '18:30'],
    duration: '1h45 phút',
    busType: 'Limousine 9 chỗ VIP & Giường phòng',
    price: 160000,
    availableSeats: 10,
    distance: '105 km',
  },
  {
    id: 'route-hn-sp',
    origin: 'Hà Nội (Sân bay Nội Bài, Phố Cổ)',
    destination: 'Lào Cai - Sapa',
    departureTimes: ['06:45', '13:30', '22:00', '23:00'],
    duration: '5h30 phút',
    busType: 'Limousine Cabin Đôi Tình Yêu & Đơn VIP',
    price: 350000,
    availableSeats: 9,
    distance: '315 km (Cao tốc Nội Bài - Lào Cai)',
  },
];

export const ScheduleSection: React.FC<ScheduleSectionProps> = ({ onSelectRoute }) => {
  const [filterType, setFilterType] = useState<'all' | 'popular'>('all');

  const filteredRoutes = filterType === 'popular'
    ? POPULAR_ROUTES.filter((r) => r.isPopular)
    : POPULAR_ROUTES;

  return (
    <section id="schedule" className="py-20 bg-slate-950 text-white relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Tiêu đề mục */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="inline-block px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-400 text-xs font-bold uppercase tracking-wider mb-3">
            Lịch Trình Xuất Bến & Giá Vé Minh Bạch
          </span>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-white">
            Các Tuyến Đường Trọng Điểm Của Hồng Mạnh
          </h2>
          <p className="text-slate-400 text-sm sm:text-base mt-3">
            Hàng chục chuyến xe xuất bến liên tục mỗi ngày, cam kết đúng giờ và đưa đón tận tình.
          </p>

          {/* Tab chọn nhanh */}
          <div className="flex justify-center items-center gap-2 mt-6">
            <button
              onClick={() => setFilterType('all')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                filterType === 'all'
                  ? 'bg-amber-400 text-slate-950 shadow-lg shadow-amber-500/20'
                  : 'bg-slate-900 text-slate-300 border border-slate-800 hover:bg-slate-800'
              }`}
            >
              Tất Cả Tuyến Xe ({POPULAR_ROUTES.length})
            </button>
            <button
              onClick={() => setFilterType('popular')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                filterType === 'popular'
                  ? 'bg-amber-400 text-slate-950 shadow-lg shadow-amber-500/20'
                  : 'bg-slate-900 text-slate-300 border border-slate-800 hover:bg-slate-800'
              }`}
            >
              Tuyến Xe Nổi Bật Hot
            </button>
          </div>
        </div>

        {/* Danh sách các thẻ Lịch trình */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRoutes.map((route) => (
            <div
              key={route.id}
              className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 hover:border-amber-500/50 transition-all duration-300 flex flex-col justify-between group shadow-lg hover:shadow-2xl hover:shadow-amber-500/5"
            >
              <div>
                {/* Header card: Tuyến đường & badge HOT */}
                <div className="flex items-start justify-between gap-2 mb-3">
                  <span className="text-xs font-semibold px-2.5 py-1 rounded bg-slate-800 text-slate-300 flex items-center gap-1">
                    <Bus className="w-3.5 h-3.5 text-amber-400" />
                    <span>{route.busType.split('&')[0]}</span>
                  </span>
                  {route.isPopular && (
                    <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-400 border border-orange-500/30">
                      Tuyến Hot
                    </span>
                  )}
                </div>

                {/* Tuyến đi - đến */}
                <div className="space-y-2 py-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                    <span className="text-sm font-bold text-white">{route.origin}</span>
                  </div>
                  <div className="ml-1 pl-3 border-l-2 border-dashed border-slate-700 text-xs text-slate-400 py-0.5">
                    Khoảng cách: {route.distance} • Thời gian chạy: {route.duration}
                  </div>
                  <div className="flex items-center gap-2.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-orange-500" />
                    <span className="text-sm font-bold text-white">{route.destination}</span>
                  </div>
                </div>

                {/* Giờ xuất bến */}
                <div className="mt-4 pt-3 border-t border-slate-800/80">
                  <div className="text-xs font-semibold text-slate-400 mb-2 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-amber-400" />
                    <span>Khung giờ xuất bến hàng ngày:</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {route.departureTimes.map((time, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-1 rounded bg-slate-950 border border-slate-800 text-xs font-mono font-bold text-amber-300"
                      >
                        {time}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Footer card: Giá vé & Nút đặt giữ chỗ */}
              <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-[11px] text-slate-400 block">Giá vé niêm yết:</span>
                  <span className="text-xl font-black text-amber-400">
                    {route.price.toLocaleString('vi-VN')}
                    <span className="text-xs font-normal text-slate-400 ml-1">đ/vé</span>
                  </span>
                </div>

                <button
                  id={`btn-book-route-${route.id}`}
                  onClick={() => onSelectRoute(route)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 group-hover:bg-gradient-to-r group-hover:from-amber-400 group-hover:to-orange-500 transition-all flex items-center gap-1.5 shadow-md cursor-pointer"
                >
                  <span>Đặt Ghế Này</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

            </div>
          ))}
        </div>

        {/* Thông báo hỗ trợ đặt xe theo đoàn */}
        <div className="mt-12 bg-gradient-to-r from-slate-900 via-slate-800/80 to-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center shrink-0">
              <Bus className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-base font-bold text-white">Quý khách cần thuê xe trọn gói hoặc đặt vé theo đoàn?</h4>
              <p className="text-xs sm:text-sm text-slate-400">Ưu đãi giảm ngay 10% - 15% cho khách đoàn, hợp đồng tham quan du lịch, cưới hỏi.</p>
            </div>
          </div>
          <a
            href="tel:0988123456"
            className="px-5 py-3 rounded-xl bg-slate-950 border border-slate-700 hover:border-amber-400 text-amber-400 font-bold text-xs whitespace-nowrap transition-colors"
          >
            Liên hệ hợp đồng: 0988.123.456
          </a>
        </div>

      </div>
    </section>
  );
};
