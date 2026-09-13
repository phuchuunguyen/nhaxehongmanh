import React, { useState, useEffect } from 'react';
import { 
  Bus, 
  Phone, 
  Mail, 
  MapPin, 
  Clock, 
  ShieldCheck, 
  Lock, 
  ChevronRight,
  ArrowUp,
  Sparkles
} from 'lucide-react';
import { configService } from '../services/configService';

interface FooterProps {
  onNavigateToAdmin: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigateToAdmin }) => {
  const [config, setConfig] = useState(configService.getConfig());

  useEffect(() => {
    const unsub = configService.subscribe((updated) => setConfig(updated));
    return () => unsub();
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer id="contact" className="bg-[#060910] text-slate-400 pt-16 pb-12 border-t border-white/[0.08] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top Footer */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 pb-12 border-b border-white/[0.08]">
          
          {/* Cột 1: Thông tin Nhà xe Hồng Mạnh */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              {config.showLogo !== false && config.logoUrl ? (
                <img
                  src={config.logoUrl}
                  alt={`Logo Nhà Xe ${config.brandName}`}
                  className="w-12 h-12 rounded-full object-cover shadow-lg shadow-amber-500/20 border-2 border-amber-400/50 bg-[#090d16]"
                  onError={(e) => {
                    e.currentTarget.src = '/images/logo-hong-manh.png';
                  }}
                />
              ) : (
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 via-amber-500 to-orange-500 flex items-center justify-center text-slate-950 font-black shadow-lg shadow-amber-500/20">
                  <Bus className="w-6 h-6 stroke-[2.5]" />
                </div>
              )}
              <div>
                <span className="text-lg font-black text-white tracking-tight block leading-none">
                  NHÀ XE {config.brandName}
                </span>
                <span className="text-[11px] text-amber-400 font-bold uppercase tracking-wider">
                  Limousine VIP {config.licensePlate}
                </span>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Dịch vụ vận tải hành khách chất lượng cao chuyên tuyến Gia Lai ⇄ Bình Định. 
              Dàn xe {config.vehicleModel} đời mới, trần LED ánh sao la bàn 3D, đúng giờ, an toàn và chu đáo.
            </p>

            <div className="space-y-2 pt-1 text-xs text-slate-300">
              <div className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Xuất bến: <strong>{config.morningDepartureTime} Gia Lai</strong> • <strong>{config.returnDepartureTime} Bình Định</strong></span>
              </div>
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Bảo hiểm hành khách đầy đủ • Lái xe an toàn 100%</span>
              </div>
            </div>
          </div>

          {/* Cột 2: Bến Đỗ & Điểm Đón Gia Lai */}
          <div className="lg:col-span-4 space-y-3">
            <h4 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
              <MapPin className="w-4 h-4 text-amber-400" />
              <span>{config.stationGiaLaiName}</span>
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-300">
              <li className="flex items-start gap-2">
                <ChevronRight className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                <span><strong className="text-white">Trụ sở bến:</strong> {config.stationGiaLaiAddress}</span>
              </li>
              <li className="flex items-start gap-2">
                <ChevronRight className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                <span><strong className="text-white">TP. Pleiku:</strong> Đón trả tận nhà, khách sạn theo yêu cầu.</span>
              </li>
              <li className="flex items-start gap-2">
                <ChevronRight className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                <span><strong className="text-white">Dọc Quốc Lộ 19:</strong> Đak Pơ, TX. An Khê, trạm dừng đèo An Khê.</span>
              </li>
            </ul>
          </div>

          {/* Cột 3: Bến Đỗ Bình Định & Tổng Đài */}
          <div className="lg:col-span-4 space-y-3">
            <h4 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
              <Phone className="w-4 h-4 text-amber-400" />
              <span>{config.stationBinhDinhName}</span>
            </h4>

            <div className="p-4 rounded-2xl bg-[#0f1524] border border-white/[0.08] space-y-1.5 shadow-lg">
              <div className="text-[11px] text-slate-400 font-medium">Hotline đặt vé & nhận gửi hàng hỏa tốc:</div>
              <a
                href={`tel:${config.hotline1.replace(/[^0-9]/g, '')}`}
                className="text-lg font-black text-amber-400 hover:text-amber-300 block transition-colors tracking-tight"
              >
                {config.hotline1} {config.hotline2 && `• ${config.hotline2}`}
              </a>
            </div>

            <ul className="space-y-2 text-xs text-slate-300">
              <li className="flex items-start gap-2">
                <ChevronRight className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                <span><strong className="text-white">Điểm trả khách:</strong> {config.stationBinhDinhAddress}</span>
              </li>
              <li className="flex items-start gap-2">
                <ChevronRight className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                <span><strong className="text-white">Sân bay Phù Cát:</strong> Đưa đón tận sảnh ga bay đúng giờ bay.</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>{config.email}</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Footer */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            © {new Date().getFullYear()} Nhà Xe Hồng Mạnh • Limousine JAC Sunray VIP 81H-037.61.
          </div>

          <div className="flex items-center space-x-4">
            <a href="#home" className="hover:text-amber-400 transition-colors">Trang chủ</a>
            <span>•</span>
            <a href="#schedule" className="hover:text-amber-400 transition-colors">Lộ trình QL19</a>
            <span>•</span>
            <a href="#gallery" className="hover:text-amber-400 transition-colors">Thư viện ảnh</a>
            <span>•</span>
            <button
              id="footer-admin-link"
              onClick={onNavigateToAdmin}
              className="hover:text-amber-400 transition-colors flex items-center gap-1 cursor-pointer font-bold text-slate-400"
            >
              <Lock className="w-3 h-3 text-amber-400" />
              <span>Quản trị viên</span>
            </button>
            <span>•</span>
            <button
              onClick={scrollToTop}
              className="p-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-amber-400 transition-colors"
              title="Lên đầu trang"
            >
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

      </div>
    </footer>
  );
};
