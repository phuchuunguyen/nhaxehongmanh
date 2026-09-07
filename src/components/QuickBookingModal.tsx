import React, { useState, useEffect } from 'react';
import { BookingSearchQuery, RouteSchedule } from '../types';
import { X, Phone, CheckCircle2, Bus, Calendar, MapPin, Armchair, Sparkles } from 'lucide-react';
import { configService } from '../services/configService';

interface QuickBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  searchQuery?: BookingSearchQuery | null;
  selectedRoute?: RouteSchedule | null;
}

export const QuickBookingModal: React.FC<QuickBookingModalProps> = ({
  isOpen,
  onClose,
  searchQuery,
  selectedRoute,
}) => {
  const [config, setConfig] = useState(configService.getConfig());

  useEffect(() => {
    const unsub = configService.subscribe((updated) => setConfig(updated));
    return () => unsub();
  }, []);

  if (!isOpen) return null;

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [pickupPoint, setPickupPoint] = useState('');
  const [selectedSeats, setSelectedSeats] = useState<string[]>(['VIP-01']);
  const [isSuccess, setIsSuccess] = useState(false);
  const [bookingCode, setBookingCode] = useState('');

  // Giá vé niêm yết
  const unitPrice = selectedRoute ? selectedRoute.price : config.defaultTicketPrice;
  const totalPrice = unitPrice * selectedSeats.length;

  const originText = selectedRoute ? selectedRoute.origin : searchQuery?.origin || 'Ia Grai, Gia Lai';
  const destText = selectedRoute ? selectedRoute.destination : searchQuery?.destination || 'Hoài Ân, Bình Định';
  const dateText = searchQuery?.departureDate || new Date().toISOString().split('T')[0];

  // Danh sách các vị trí ghế VIP trên Limousine JAC Sunray 81H-037.61
  const cabins = [
    { id: 'VIP-01', name: 'Ghế 01 (Cạnh cửa)', available: true },
    { id: 'VIP-02', name: 'Ghế 02', available: false },
    { id: 'VIP-03', name: 'Ghế 03 (Khoang giữa)', available: true },
    { id: 'VIP-04', name: 'Ghế 04', available: true },
    { id: 'VIP-05', name: 'Ghế 05 (Khoang giữa)', available: true },
    { id: 'VIP-06', name: 'Ghế 06', available: false },
    { id: 'VIP-07', name: 'Ghế 07 (Hàng sau)', available: true },
    { id: 'VIP-08', name: 'Ghế 08 (Hàng sau)', available: true },
  ];

  const toggleSeat = (id: string, available: boolean) => {
    if (!available) return;
    if (selectedSeats.includes(id)) {
      if (selectedSeats.length > 1) {
        setSelectedSeats(selectedSeats.filter((s) => s !== id));
      }
    } else {
      setSelectedSeats([...selectedSeats, id]);
    }
  };

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerPhone || !customerName) {
      alert('Vui lòng nhập họ tên và số điện thoại để nhà xe liên hệ đón khách.');
      return;
    }
    const code = `HM-${Math.floor(100000 + Math.random() * 900000)}`;
    setBookingCode(code);
    setIsSuccess(true);
  };

  return (
    <div
      id="booking-modal-overlay"
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200"
    >
      <div className="relative w-full max-w-xl bg-[#111726] border border-white/[0.12] rounded-3xl shadow-2xl overflow-hidden my-6 text-white">
        
        {/* Header Modal */}
        <div className="bg-[#0b0f19] p-5 border-b border-white/[0.08] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-400/20 text-amber-400 border border-amber-500/30 flex items-center justify-center font-bold">
              <Bus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-white">
                {isSuccess ? 'Đặt Vé Giữ Chỗ Thành Công!' : `Đặt Vé Xe Limousine ${config.brandName}`}
              </h3>
              <p className="text-xs text-amber-400/90 font-medium">
                {isSuccess ? 'Mã đặt chỗ của bạn đã được ghi nhận' : `${config.vehicleModel} ${config.licensePlate} (${config.subTitle})`}
              </p>
            </div>
          </div>
          <button
            id="btn-close-booking-modal"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Nội dung Modal */}
        <div className="p-6">
          {isSuccess ? (
            /* Màn hình thành công */
            <div className="text-center py-4 space-y-4">
              <div className="w-16 h-16 rounded-3xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/10">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <h4 className="text-xl font-black text-white">Xác Nhận Giữ Chỗ Thành Công!</h4>
              <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto leading-relaxed">
                Cảm ơn quý khách <strong className="text-white">{customerName}</strong>. Tổng đài viên Nhà xe {config.brandName} sẽ gọi đến số <strong className="text-amber-400">{customerPhone}</strong> trong vòng 5 phút để xác nhận điểm đón chính xác.
              </p>

              <div className="p-4 rounded-2xl bg-[#090d16] border border-white/[0.08] max-w-md mx-auto text-left space-y-2 text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Mã đặt vé:</span>
                  <span className="font-mono font-black text-amber-400 text-sm">{bookingCode}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Hành trình:</span>
                  <span className="text-white font-bold">{originText} ➔ {destText}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Ngày đi:</span>
                  <span className="text-white font-medium">{dateText}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Vị trí ghế VIP:</span>
                  <span className="text-amber-300 font-extrabold">{selectedSeats.join(', ')}</span>
                </div>
                <div className="flex justify-between items-center pt-2.5 border-t border-white/[0.08] text-sm">
                  <span className="text-slate-300 font-medium">Tổng tiền vé niêm yết:</span>
                  <span className="font-black text-amber-400 text-base">{totalPrice.toLocaleString('vi-VN')} đ</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-3">
                <a
                  href={`tel:${config.hotline1.replace(/[^0-9]/g, '')}`}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-amber-400 text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center gap-2 hover:bg-amber-300 transition-colors shadow-lg shadow-amber-500/25"
                >
                  <Phone className="w-4 h-4" />
                  <span>Gọi Hotline {config.hotline1} xác nhận ngay</span>
                </a>
                <button
                  onClick={onClose}
                  className="w-full sm:w-auto px-5 py-3 rounded-xl bg-white/[0.06] text-slate-300 font-bold text-xs hover:bg-white/[0.1] transition-colors cursor-pointer"
                >
                  Đóng cửa sổ
                </button>
              </div>
            </div>
          ) : (
            /* Form Đặt Vé */
            <form onSubmit={handleBookingSubmit} className="space-y-5">
              
              {/* Tóm tắt lộ trình */}
              <div className="p-3.5 rounded-2xl bg-[#090d16] border border-white/[0.08] flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-amber-400" />
                  <span className="text-white font-bold">{originText}</span>
                  <span className="text-slate-500">➔</span>
                  <span className="text-white font-bold">{destText}</span>
                </div>
                <div className="flex items-center gap-1.5 text-slate-400 font-medium">
                  <Calendar className="w-3.5 h-3.5 text-amber-400" />
                  <span>{dateText}</span>
                </div>
              </div>

              {/* Sơ đồ chọn ghế VIP */}
              <div>
                <label className="block text-xs font-bold text-slate-200 mb-2 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Armchair className="w-4 h-4 text-amber-400" /> Chọn Vị Trí Ghế Da VIP
                  </span>
                  <span className="text-[11px] text-amber-400 font-normal">Đã chọn: {selectedSeats.join(', ')}</span>
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {cabins.map((cabin) => {
                    const isSelected = selectedSeats.includes(cabin.id);
                    return (
                      <button
                        key={cabin.id}
                        type="button"
                        onClick={() => toggleSeat(cabin.id, cabin.available)}
                        disabled={!cabin.available}
                        className={`p-2.5 rounded-2xl text-center border transition-all text-xs font-medium cursor-pointer ${
                          !cabin.available
                            ? 'bg-black/30 border-white/[0.04] text-slate-600 cursor-not-allowed line-through'
                            : isSelected
                            ? 'bg-amber-400 text-slate-950 border-amber-300 font-black shadow-lg shadow-amber-500/20'
                            : 'bg-[#090d16] border-white/[0.08] text-slate-300 hover:border-amber-400/40'
                        }`}
                      >
                        <div className="font-extrabold">{cabin.id}</div>
                        <div className={`text-[10px] ${isSelected ? 'text-slate-950 font-bold' : 'text-slate-500'}`}>
                          {cabin.available ? (isSelected ? 'Đã chọn' : 'Còn trống') : 'Đã bán'}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Thông tin khách hàng */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Họ và tên hành khách <span className="text-amber-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ví dụ: Nguyễn Văn An"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.12] text-white text-xs sm:text-sm focus:outline-none focus:border-amber-400 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Số điện thoại nhận vé <span className="text-amber-400">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="0981xxxxxx"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.12] text-white text-xs sm:text-sm focus:outline-none focus:border-amber-400 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Điểm đón mong muốn (hoặc địa chỉ đón tận nhà)
                </label>
                <input
                  type="text"
                  placeholder="Ví dụ: 32A Nguyễn Trãi, Ia Kha hoặc khách sạn Pleiku..."
                  value={pickupPoint}
                  onChange={(e) => setPickupPoint(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.12] text-white text-xs sm:text-sm focus:outline-none focus:border-amber-400 transition-all"
                />
              </div>

              {/* Tạm tính & Nút Đặt */}
              <div className="pt-4 border-t border-white/[0.08] flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-400 block">Tạm tính ({selectedSeats.length} vé):</span>
                  <span className="text-xl font-black text-amber-400">
                    {totalPrice.toLocaleString('vi-VN')} đ
                  </span>
                </div>

                <button
                  type="submit"
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-black text-xs sm:text-sm shadow-lg shadow-amber-500/25 transition-all cursor-pointer transform hover:-translate-y-0.5"
                >
                  Xác Nhận Giữ Chỗ
                </button>
              </div>
            </form>
          )}
        </div>

      </div>
    </div>
  );
};
