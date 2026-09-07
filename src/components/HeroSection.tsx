import React, { useState } from 'react';
import { 
  Calendar, 
  MapPin, 
  Search, 
  ShieldCheck, 
  Clock, 
  Sparkles, 
  ArrowRightLeft, 
  PhoneCall,
  Wifi,
  Coffee,
  Tv
} from 'lucide-react';
import { BookingSearchQuery } from '../types';

interface HeroSectionProps {
  onSearch: (query: BookingSearchQuery) => void;
  onQuickCall: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onSearch, onQuickCall }) => {
  // Lấy ngày hôm nay theo định dạng YYYY-MM-DD
  const today = new Date().toISOString().split('T')[0];

  const [origin, setOrigin] = useState('Hà Nội (Mỹ Đình, Giáp Bát, Nước Ngầm)');
  const [destination, setDestination] = useState('Nam Định (TP. Nam Định, Giao Thủy, Hải Hậu)');
  const [departureDate, setDepartureDate] = useState(today);
  const [busType, setBusType] = useState('Limousine 22 Phòng VIP');
  const [passengers, setPassengers] = useState(1);

  // Đổi chiều tuyến đường tiện lợi
  const handleSwapLocations = () => {
    const temp = origin;
    setOrigin(destination);
    setDestination(temp);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch({
      origin,
      destination,
      departureDate,
      busType,
      passengers,
    });
  };

  return (
    <section id="home" className="relative min-h-[92vh] flex items-center pt-28 pb-16 overflow-hidden bg-slate-950">
      {/* Background Banner Hình Ảnh Xe Limousine Cao Cấp */}
      <div className="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?q=80&w=2000&auto=format&fit=crop"
          alt="Dàn xe khách cao cấp Hồng Mạnh"
          className="w-full h-full object-cover object-center transform scale-105 filter brightness-45 contrast-110"
        />
        {/* Lớp phủ chuyển màu Navy sang trọng tạo độ tương phản cao cho chữ */}
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/85 to-slate-950/70" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-slate-950/80" />
        
        {/* Subtle grid visual effect */}
        <div className="absolute inset-0 bg-[radial-gradient(#3b82f6_1px,transparent_1px)] [background-size:32px_32px] opacity-10 pointer-events-none" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Cột Trái: Tiêu đề & Thông điệp thương hiệu */}
          <div className="lg:col-span-7 space-y-6 text-left">
            {/* Tag Uy tín nổi bật */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-bold tracking-wide uppercase shadow-sm">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Dàn Xe Limousine Cung Điện Di Động Thế Hệ Mới</span>
            </div>

            {/* Tiêu đề chính bắt mắt */}
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.15]">
              Hành Trình An Toàn <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-amber-300 to-orange-400 font-display italic">
                Trải Nghiệm Đẳng Cấp
              </span> <br />
              Cùng Hồng Mạnh
            </h1>

            <p className="text-base sm:text-lg text-slate-300 max-w-2xl font-normal leading-relaxed">
              Nhà xe Hồng Mạnh tự hào mang đến dịch vụ vận chuyển hành khách 5 sao. 
              Xe giường nằm cao cấp, phòng VIP riêng biệt, cam kết xuất bến đúng giờ, 
              lái xe an toàn và nói không với việc đón khách dọc đường.
            </p>

            {/* Các tiện ích tiêu chuẩn đi kèm */}
            <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-200 pt-2">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900/80 border border-slate-800 backdrop-blur-sm">
                <Wifi className="w-4 h-4 text-amber-400" />
                <span>Wifi Tốc Độ Cao 5G</span>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900/80 border border-slate-800 backdrop-blur-sm">
                <Coffee className="w-4 h-4 text-amber-400" />
                <span>Nước Suối & Khăn Lạnh Free</span>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900/80 border border-slate-800 backdrop-blur-sm">
                <Tv className="w-4 h-4 text-amber-400" />
                <span>Màn Hình Smart TV Riêng</span>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900/80 border border-slate-800 backdrop-blur-sm">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Bảo Hiểm Hành Khách 100%</span>
              </div>
            </div>

            {/* Nút Call To Action nhanh */}
            <div className="flex flex-wrap items-center gap-4 pt-3">
              <button
                id="hero-btn-book-now"
                onClick={() => {
                  const formEl = document.getElementById('booking-quick-card');
                  formEl?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="px-7 py-3.5 rounded-xl font-bold text-sm text-slate-950 bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 shadow-xl shadow-amber-500/25 transition-all transform hover:-translate-y-0.5 active:translate-y-0 flex items-center gap-2.5 cursor-pointer"
              >
                <span>Đặt Giữ Chỗ Trực Tuyến</span>
              </button>

              <button
                id="hero-btn-hotline"
                onClick={onQuickCall}
                className="px-6 py-3.5 rounded-xl font-bold text-sm text-white bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 transition-all flex items-center gap-2.5 shadow-md cursor-pointer"
              >
                <PhoneCall className="w-4 h-4 text-amber-400 animate-bounce" />
                <span>Gọi Tổng Đài: 1900 6886</span>
              </button>
            </div>
          </div>

          {/* Cột Phải: Form Đặt Vé Nhanh Mô Phỏng Hiện Đại */}
          <div className="lg:col-span-5" id="booking-quick-card">
            <div className="bg-slate-900/95 border border-slate-800/90 rounded-2xl p-6 sm:p-7 shadow-2xl backdrop-blur-xl relative overflow-hidden">
              {/* Header của form */}
              <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-5">
                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" />
                    Đặt Vé Xe Nhanh Chóng
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">Giữ chỗ ngay chỉ trong 60 giây - Nhận vé qua SMS</p>
                </div>
                <div className="text-right">
                  <span className="text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-1 rounded">
                    Còn vé hôm nay
                  </span>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Điểm đi & Điểm đến có nút Swap tiện lợi */}
                <div className="relative space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-amber-400" /> Điểm khởi hành (Điểm đi)
                    </label>
                    <select
                      id="select-origin"
                      value={origin}
                      onChange={(e) => setOrigin(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all"
                    >
                      <option value="Hà Nội (Mỹ Đình, Giáp Bát, Nước Ngầm)">Hà Nội (Mỹ Đình, Giáp Bát, Nước Ngầm)</option>
                      <option value="Nam Định (TP. Nam Định, Giao Thủy, Hải Hậu)">Nam Định (TP. Nam Định, Giao Thủy, Hải Hậu)</option>
                      <option value="Thái Bình (TP. Thái Bình, Tiền Hải, Kiến Xương)">Thái Bình (TP. Thái Bình, Tiền Hải, Kiến Xương)</option>
                      <option value="Nghệ An (TP. Vinh, Diễn Châu, Hoàng Mai)">Nghệ An (TP. Vinh, Diễn Châu, Hoàng Mai)</option>
                      <option value="Thanh Hóa (TP. Thanh Hóa, Bỉm Sơn, Sầm Sơn)">Thanh Hóa (TP. Thanh Hóa, Bỉm Sơn, Sầm Sơn)</option>
                      <option value="Đà Nẵng (Bến xe Trung Tâm Đà Nẵng)">Đà Nẵng (Bến xe Trung Tâm Đà Nẵng)</option>
                    </select>
                  </div>

                  {/* Nút đảo vị trí điểm đi - điểm đến */}
                  <div className="absolute right-4 top-[50%] -translate-y-[50%] z-10 hidden sm:block">
                    <button
                      type="button"
                      onClick={handleSwapLocations}
                      title="Đổi chiều đi - về"
                      className="p-2 rounded-full bg-slate-800 text-amber-400 hover:text-white hover:bg-amber-500 border border-slate-700 shadow-md transition-all cursor-pointer"
                    >
                      <ArrowRightLeft className="w-4 h-4 rotate-90" />
                    </button>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-orange-400" /> Điểm đến (Nơi đến)
                    </label>
                    <select
                      id="select-destination"
                      value={destination}
                      onChange={(e) => setDestination(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all"
                    >
                      <option value="Nam Định (TP. Nam Định, Giao Thủy, Hải Hậu)">Nam Định (TP. Nam Định, Giao Thủy, Hải Hậu)</option>
                      <option value="Hà Nội (Mỹ Đình, Giáp Bát, Nước Ngầm)">Hà Nội (Mỹ Đình, Giáp Bát, Nước Ngầm)</option>
                      <option value="Nghệ An (TP. Vinh, Diễn Châu, Hoàng Mai)">Nghệ An (TP. Vinh, Diễn Châu, Hoàng Mai)</option>
                      <option value="Thanh Hóa (TP. Thanh Hóa, Bỉm Sơn, Sầm Sơn)">Thanh Hóa (TP. Thanh Hóa, Bỉm Sơn, Sầm Sơn)</option>
                      <option value="Đà Nẵng (Bến xe Trung Tâm Đà Nẵng)">Đà Nẵng (Bến xe Trung Tâm Đà Nẵng)</option>
                      <option value="Thái Bình (TP. Thái Bình, Tiền Hải, Kiến Xương)">Thái Bình (TP. Thái Bình, Tiền Hải, Kiến Xương)</option>
                    </select>
                  </div>
                </div>

                {/* Ngày đi & Số lượng hành khách */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-amber-400" /> Ngày xuất bến
                    </label>
                    <input
                      id="input-departure-date"
                      type="date"
                      min={today}
                      value={departureDate}
                      onChange={(e) => setDepartureDate(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all [color-scheme:dark]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Số vé đặt
                    </label>
                    <select
                      id="select-passengers"
                      value={passengers}
                      onChange={(e) => setPassengers(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all"
                    >
                      <option value={1}>1 Vé (1 Giường)</option>
                      <option value={2}>2 Vé (2 Giường)</option>
                      <option value={3}>3 Vé (Gia đình)</option>
                      <option value={4}>4 Vé</option>
                      <option value={5}>5+ Vé (Đoàn du lịch)</option>
                    </select>
                  </div>
                </div>

                {/* Loại xe mong muốn */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Hạng phòng / Loại xe
                  </label>
                  <select
                    id="select-bus-type"
                    value={busType}
                    onChange={(e) => setBusType(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all"
                  >
                    <option value="Limousine 22 Phòng VIP">Limousine 22 Phòng VIP (Cung Điện Di Động)</option>
                    <option value="Giường Nằm 34 Phòng Đời Mới">Giường Nằm 34 Phòng Đời Mới 2025</option>
                    <option value="Limousine 9 Chỗ Hạng Thương Gia">Limousine 9 Chỗ Trung Chuyển Tận Nơi</option>
                  </select>
                </div>

                {/* Nút Tìm kiếm & Đặt vé CTA nổi bật */}
                <button
                  id="btn-search-trips"
                  type="submit"
                  className="w-full mt-2 py-3.5 px-6 rounded-xl font-extrabold text-sm text-slate-950 bg-gradient-to-r from-amber-400 via-amber-500 to-orange-500 hover:from-amber-300 hover:to-orange-400 shadow-xl shadow-amber-500/30 transition-all duration-200 transform active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Search className="w-4 h-4 stroke-[2.5]" />
                  <span>Tìm Chuyến & Xem Giá Vé</span>
                </button>

                {/* Cam kết nhỏ dưới form */}
                <p className="text-[11px] text-center text-slate-400 flex items-center justify-center gap-2 pt-1">
                  <Clock className="w-3.5 h-3.5 text-amber-400" />
                  <span>Cam kết xuất bến đúng giờ - Hoàn tiền 100% nếu trễ chuyến</span>
                </p>
              </form>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
