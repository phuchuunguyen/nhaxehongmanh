import React, { useState } from 'react';
import { BookingSearchQuery, RouteSchedule } from '../types';
import { X, Phone, CheckCircle2, Bus, Calendar, MapPin, Armchair, Sparkles } from 'lucide-react';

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
  if (!isOpen) return null;

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [pickupPoint, setPickupPoint] = useState('');
  const [selectedSeats, setSelectedSeats] = useState<string[]>(['VIP-01']);
  const [isSuccess, setIsSuccess] = useState(false);
  const [bookingCode, setBookingCode] = useState('');

  // Giá vé cơ bản
  const unitPrice = selectedRoute ? selectedRoute.price : 200000;
  const totalPrice = unitPrice * selectedSeats.length;

  const originText = selectedRoute ? selectedRoute.origin : searchQuery?.origin || 'Hà Nội';
  const destText = selectedRoute ? selectedRoute.destination : searchQuery?.destination || 'Nam Định';
  const dateText = searchQuery?.departureDate || new Date().toISOString().split('T')[0];

  // Danh sách các phòng mô phỏng
  const cabins = [
    { id: 'VIP-01', name: 'Phòng 01 (Tầng 1)', available: true },
    { id: 'VIP-02', name: 'Phòng 02 (Tầng 1)', available: false },
    { id: 'VIP-03', name: 'Phòng 03 (Tầng 1)', available: true },
    { id: 'VIP-04', name: 'Phòng 04 (Tầng 1)', available: true },
    { id: 'VIP-05', name: 'Phòng 05 (Tầng 2)', available: true },
    { id: 'VIP-06', name: 'Phòng 06 (Tầng 2)', available: false },
    { id: 'VIP-07', name: 'Phòng 07 (Tầng 2)', available: true },
    { id: 'VIP-08', name: 'Phòng 08 (Tầng 2)', available: true },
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
      alert('Vui lòng nhập họ tên và số điện thoại để nhà xe liên hệ gửi vé.');
      return;
    }
    const code = `HM-${Math.floor(100000 + Math.random() * 900000)}`;
    setBookingCode(code);
    setIsSuccess(true);
  };

  return (
    <div
      id="booking-modal-overlay"
      className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200"
    >
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden my-8">
        
        {/* Header Modal */}
        <div className="bg-slate-950 p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
              <Bus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white">
                {isSuccess ? 'Đặt Chỗ Thành Công!' : 'Đặt Vé Xe Hồng Mạnh'}
              </h3>
              <p className="text-xs text-slate-400">
                {isSuccess ? 'Hệ thống đã ghi nhận mã đặt chỗ của bạn' : 'Giữ chỗ trực tuyến an toàn • Thanh toán khi lên xe'}
              </p>
            </div>
          </div>
          <button
            id="btn-close-booking-modal"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Nội dung Modal */}
        <div className="p-6">
          {isSuccess ? (
            /* Màn hình thành công */
            <div className="text-center py-6 space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto mb-2">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h4 className="text-xl font-black text-white">Xác Nhận Giữ Chỗ Thành Công!</h4>
              <p className="text-sm text-slate-300 max-w-md mx-auto">
                Cảm ơn quý khách <strong className="text-white">{customerName}</strong>. Tổng đài viên Nhà xe Hồng Mạnh sẽ gọi điện xác nhận trong vòng 5 phút.
              </p>

              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 max-w-md mx-auto text-left space-y-2">
                <div className="flex justify-between text-xs text-slate-400">
                  <span>Mã đặt vé:</span>
                  <span className="font-mono font-bold text-amber-400 text-sm">{bookingCode}</span>
                </div>
                <div className="flex justify-between text-xs text-slate-400">
                  <span>Tuyến đường:</span>
                  <span className="text-white font-medium">{originText} ➔ {destText}</span>
                </div>
                <div className="flex justify-between text-xs text-slate-400">
                  <span>Ngày đi:</span>
                  <span className="text-white font-medium">{dateText}</span>
                </div>
                <div className="flex justify-between text-xs text-slate-400">
                  <span>Vị trí phòng:</span>
                  <span className="text-amber-300 font-bold">{selectedSeats.join(', ')}</span>
                </div>
                <div className="flex justify-between text-xs text-slate-400 pt-2 border-t border-slate-800">
                  <span>Tổng tiền thanh toán:</span>
                  <span className="text-base font-black text-amber-400">{totalPrice.toLocaleString('vi-VN')} đ</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
                <a
                  href="tel:19006886"
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-amber-400 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 hover:bg-amber-300 transition-colors"
                >
                  <Phone className="w-4 h-4" />
                  <span>Gọi Hotline 1900 6886 xác nhận ngay</span>
                </a>
                <button
                  onClick={onClose}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-slate-800 text-slate-300 font-semibold text-sm hover:bg-slate-700 transition-colors"
                >
                  Đóng cửa sổ
                </button>
              </div>
            </div>
          ) : (
            /* Form Đặt Vé */
            <form onSubmit={handleBookingSubmit} className="space-y-5">
              {/* Tóm tắt lộ trình */}
              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-amber-400" />
                  <span className="text-white font-bold">{originText}</span>
                  <span className="text-slate-500">➔</span>
                  <span className="text-white font-bold">{destText}</span>
                </div>
                <div className="flex items-center gap-1.5 text-slate-400">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span>{dateText}</span>
                </div>
              </div>

              {/* Sơ đồ chọn phòng / giường */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-2 flex items-center gap-1.5">
                  <Armchair className="w-4 h-4 text-amber-400" /> Chọn Vị Trí Giường/Cabin VIP
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {cabins.map((cabin) => {
                    const isSelected = selectedSeats.includes(cabin.id);
                    return (
                      <button
                        key={cabin.id}
                        type="button"
                        onClick={() => toggleSeat(cabin.id, cabin.available)}
                        disabled={!cabin.available}
                        className={`p-2.5 rounded-xl text-left border transition-all text-xs font-medium cursor-pointer ${
                          !cabin.available
                            ? 'bg-slate-950/40 border-slate-800 text-slate-600 cursor-not-allowed line-through'
                            : isSelected
                            ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold shadow-md'
                            : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        <div className="font-bold">{cabin.id}</div>
                        <div className={`text-[10px] ${isSelected ? 'text-slate-950' : 'text-slate-500'}`}>
                          {cabin.available ? (isSelected ? 'Đã chọn' : 'Còn trống') : 'Đã bán'}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Nhập Thông tin liên hệ */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Họ và tên hành khách <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ví dụ: Nguyễn Văn An"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Số điện thoại nhận vé SMS <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="0988xxxxxx"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Điểm đón mong muốn (hoặc ghi chú đón tận nhà)
                </label>
                <input
                  type="text"
                  placeholder="Ví dụ: Cổng Bến xe Mỹ Đình, ngã tư Nam Định..."
                  value={pickupPoint}
                  onChange={(e) => setPickupPoint(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              {/* Tạm tính & Nút Đặt */}
              <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-400 block">Tạm tính ({selectedSeats.length} vé):</span>
                  <span className="text-xl font-black text-amber-400">
                    {totalPrice.toLocaleString('vi-VN')} đ
                  </span>
                </div>

                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="px-6 py-3 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-bold text-sm hover:from-amber-300 hover:to-orange-400 transition-all shadow-lg shadow-amber-500/20 cursor-pointer"
                  >
                    Xác Nhận Giữ Vé
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>

      </div>
    </div>
  );
};
