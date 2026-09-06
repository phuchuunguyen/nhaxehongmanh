import React from 'react';
import { 
  Bus, 
  Phone, 
  Mail, 
  MapPin, 
  Clock, 
  ShieldCheck, 
  Lock, 
  ExternalLink,
  ChevronRight
} from 'lucide-react';

interface FooterProps {
  onNavigateToAdmin: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigateToAdmin }) => {
  return (
    <footer id="contact" className="bg-slate-950 text-slate-300 border-t border-slate-800 pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top Footer: Thương hiệu & Thông điệp */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-slate-800">
          
          {/* Cột 1: Thông tin Nhà xe Hồng Mạnh */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-slate-950 font-black">
                <Bus className="w-5 h-5 stroke-[2.5]" />
              </div>
              <span className="text-xl font-black text-white tracking-tight">
                NHÀ XE HỒNG MẠNH
              </span>
            </div>

            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Dịch vụ xe khách Limousine phòng VIP chất lượng cao hàng đầu. Cam kết mang đến chuyến đi an toàn, tiện nghi đẳng cấp 5 sao và phục vụ tận tâm từ trái tim.
            </p>

            <div className="pt-2 space-y-2">
              <div className="flex items-center gap-3 text-xs text-slate-300">
                <Clock className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Hoạt động 24/7 (Cả ngày lễ, Tết Nguyên Đán)</span>
              </div>
              <div className="flex items-center gap-3 text-xs text-slate-300">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Giấy phép KD Vận tải số: 01/2020/GP-GTVT</span>
              </div>
            </div>

            {/* Mạng xã hội */}
            <div className="pt-3 flex items-center space-x-3">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                className="w-8 h-8 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-amber-400 hover:border-amber-400 transition-colors text-xs font-bold"
              >
                FB
              </a>
              <a
                href="https://zalo.me"
                target="_blank"
                rel="noreferrer"
                className="w-8 h-8 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-amber-400 hover:border-amber-400 transition-colors text-xs font-bold"
              >
                ZL
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                className="w-8 h-8 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-amber-400 hover:border-amber-400 transition-colors text-xs font-bold"
              >
                YT
              </a>
              <a
                href="https://tiktok.com"
                target="_blank"
                rel="noreferrer"
                className="w-8 h-8 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-amber-400 hover:border-amber-400 transition-colors text-xs font-bold"
              >
                TT
              </a>
            </div>
          </div>

          {/* Cột 2: Văn phòng & Điểm đón tại Hà Nội */}
          <div className="lg:col-span-4 space-y-3">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <MapPin className="w-4 h-4 text-amber-400" />
              <span>Văn Phòng & Điểm Đón Hà Nội</span>
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li className="flex items-start gap-2">
                <ChevronRight className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                <span><strong className="text-slate-200">Bến xe Mỹ Đình:</strong> Quầy vé số 18, số 20 Phạm Hùng, Nam Từ Liêm, Hà Nội.</span>
              </li>
              <li className="flex items-start gap-2">
                <ChevronRight className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                <span><strong className="text-slate-200">Bến xe Giáp Bát:</strong> Cổng số 2 Giải Phóng, Hoàng Mai, Hà Nội.</span>
              </li>
              <li className="flex items-start gap-2">
                <ChevronRight className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                <span><strong className="text-slate-200">Bến xe Nước Ngầm:</strong> Số 01 Ngọc Hồi, Hoàng Liệt, Hoàng Mai.</span>
              </li>
              <li className="flex items-start gap-2">
                <ChevronRight className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                <span><strong className="text-slate-200">Văn phòng đón trả nội thành:</strong> 168 Trần Khát Chân, Hai Bà Trưng.</span>
              </li>
            </ul>
          </div>

          {/* Cột 3: Văn phòng Nam Định & Miền Trung, Liên hệ */}
          <div className="lg:col-span-4 space-y-3">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Phone className="w-4 h-4 text-amber-400" />
              <span>Tổng Đài & Văn Phòng Tuyến</span>
            </h4>

            <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
              <div className="text-xs text-slate-400">Hotline đặt vé & gửi hàng hóa:</div>
              <a
                href="tel:19006886"
                className="text-lg font-black text-amber-400 hover:text-amber-300 block transition-colors"
              >
                1900 6886 • 0988.123.456
              </a>
              <div className="text-[11px] text-slate-500">Cước phí cuộc gọi tính theo quy định nhà mạng</div>
            </div>

            <ul className="space-y-2 text-xs text-slate-400">
              <li className="flex items-start gap-2">
                <ChevronRight className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                <span><strong className="text-slate-200">VP Nam Định:</strong> Số 88 Giải Phóng, Lộc Hòa, TP. Nam Định.</span>
              </li>
              <li className="flex items-start gap-2">
                <ChevronRight className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                <span><strong className="text-slate-200">VP Giao Thủy / Hải Hậu:</strong> Bến xe Quất Lâm & TT. Yên Định.</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>Email: <a href="mailto:datve@nhaxehongmanh.vn" className="text-slate-200 hover:text-amber-400">datve@nhaxehongmanh.vn</a></span>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Footer: Bản quyền & Link quản trị */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            © {new Date().getFullYear()} Nhà Xe Hồng Mạnh. Bản quyền thuộc về Công ty TNHH Vận Tải Hồng Mạnh.
          </div>

          <div className="flex items-center space-x-4">
            <a href="#home" className="hover:text-slate-300 transition-colors">Trang chủ</a>
            <span>•</span>
            <a href="#schedule" className="hover:text-slate-300 transition-colors">Lịch trình</a>
            <span>•</span>
            <a href="#gallery" className="hover:text-slate-300 transition-colors">Thư viện ảnh</a>
            <span>•</span>
            <button
              id="footer-admin-link"
              onClick={onNavigateToAdmin}
              className="hover:text-amber-400 transition-colors flex items-center gap-1 cursor-pointer font-medium"
            >
              <Lock className="w-3 h-3 text-amber-400" />
              <span>Đăng nhập Admin</span>
            </button>
          </div>
        </div>

      </div>
    </footer>
  );
};
