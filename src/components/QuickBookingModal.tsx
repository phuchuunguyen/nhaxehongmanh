import React, { useState, useEffect, useCallback } from 'react';
import { BookingSearchQuery, RouteSchedule, BookingRecord } from '../types';
import { X, Phone, CheckCircle2, Bus, Calendar, MapPin, Armchair, AlertCircle, ShieldCheck, Send, MessageSquare, Copy, Check, ExternalLink, QrCode, CreditCard } from 'lucide-react';
import { configService } from '../services/configService';
import { bookingService } from '../services/bookingService';
import { notificationService } from '../services/notificationService';
import { seatService } from '../services/seatService';
import { SeatMapConfig } from '../types';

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
  // 1. All hooks must be defined at the top unconditionally (Rules of Hooks)
  const [config, setConfig] = useState(configService.getConfig());
  const [seatConfig, setSeatConfig] = useState<SeatMapConfig>(() => seatService.getSeatConfig());
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [pickupPoint, setPickupPoint] = useState('');
  const [selectedSeats, setSelectedSeats] = useState<string[]>(['VIP-01']);
  const [isSuccess, setIsSuccess] = useState(false);
  const [bookingCode, setBookingCode] = useState('');
  const [formError, setFormError] = useState('');
  const todayStr = new Date().toISOString().split('T')[0];
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [copiedBank, setCopiedBank] = useState(false);
  const [copiedTransferInfo, setCopiedTransferInfo] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [telegramStatus, setTelegramStatus] = useState<'sent' | 'pending' | 'disabled'>('pending');
  const [copiedText, setCopiedText] = useState(false);
  const [currentBooking, setCurrentBooking] = useState<BookingRecord | null>(null);

  // Subscribe to config and seatConfig changes
  useEffect(() => {
    const unsub = configService.subscribe((updated) => setConfig(updated));
    const unsubSeat = seatService.subscribe((sc) => setSeatConfig(sc));
    return () => {
      unsub();
      unsubSeat();
    };
  }, []);

  // Handle ESC key to close modal & prevent background body scrolling
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const originText = selectedRoute ? selectedRoute.origin : searchQuery?.origin || 'Ia Grai, Gia Lai';
  const destText = selectedRoute ? selectedRoute.destination : searchQuery?.destination || 'Hoài Ân, Bình Định';
  const dateText = selectedDate;

  // Sync state when modal opens or query changes
  useEffect(() => {
    if (isOpen) {
      setIsSuccess(false);
      setFormError('');
      setCopiedText(false);
      setCopiedBank(false);
      setCopiedTransferInfo(false);
      setCurrentBooking(null);

      // Auto pre-select departure date from search query (đảm bảo không nhỏ hơn hôm nay)
      const validInitialDate =
        searchQuery?.departureDate && searchQuery.departureDate >= todayStr
          ? searchQuery.departureDate
          : todayStr;
      setSelectedDate(validInitialDate);

      // Khóa ghế động: lấy các ghế đã đặt trong ngày và loại trừ ghế bảo trì
      const initialBooked = bookingService.getBookedSeats(validInitialDate, originText, destText);
      const allActiveSeats = seatConfig.seats
        .filter((s) => !s.isMaintenance)
        .map((s) => s.id);
      const availableList = allActiveSeats.filter((s) => !initialBooked.includes(s));

      const neededSeats = searchQuery?.passengers || 1;
      const preSelected = availableList.slice(0, Math.min(neededSeats, availableList.length));
      setSelectedSeats(preSelected.length > 0 ? preSelected : (availableList[0] ? [availableList[0]] : []));
    }
  }, [isOpen, searchQuery, selectedRoute, originText, destText, todayStr, seatConfig]);

  // Cập nhật lại ghế đang chọn nếu người dùng đổi ngày mà ghế đó đã có người đặt
  useEffect(() => {
    if (!isOpen) return;
    const currentBooked = bookingService.getBookedSeats(selectedDate, originText, destText);
    setSelectedSeats((prev) => {
      const allActiveSeats = seatConfig.seats
        .filter((s) => !s.isMaintenance)
        .map((s) => s.id);
      const validSeats = prev.filter((seat) => !currentBooked.includes(seat) && allActiveSeats.includes(seat));
      if (validSeats.length > 0) return validSeats;
      const firstFree = allActiveSeats.find((s) => !currentBooked.includes(s));
      return firstFree ? [firstFree] : [];
    });
  }, [selectedDate, originText, destText, isOpen, seatConfig]);

  // Lấy danh sách các ghế đã được đặt trong ngày theo tuyến xe
  const bookedSeats = bookingService.getBookedSeats(dateText, originText, destText);

  // Danh sách các vị trí ghế xe khách theo cấu hình động
  const cabins = seatConfig.seats.map((seat) => {
    const isBooked = bookedSeats.includes(seat.id);
    const isMaintenance = Boolean(seat.isMaintenance);
    const available = !isBooked && !isMaintenance;
    return {
      id: seat.id,
      name: seat.name,
      available,
      isBooked,
      isMaintenance,
    };
  });

  // Handle seat toggle
  const toggleSeat = useCallback((id: string, available: boolean) => {
    if (!available) return;
    setFormError('');
    setSelectedSeats((prev) => {
      if (prev.includes(id)) {
        if (prev.length > 1) {
          return prev.filter((s) => s !== id);
        }
        return prev; // Giữ ít nhất 1 ghế
      } else {
        return [...prev, id];
      }
    });
  }, []);

  // Giá vé niêm yết
  const unitPrice = selectedRoute ? selectedRoute.price : config.defaultTicketPrice;
  const totalPrice = unitPrice * selectedSeats.length;

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!customerName.trim()) {
      setFormError('Vui lòng nhập họ và tên hành khách.');
      return;
    }
    const cleanPhone = customerPhone.replace(/[^0-9]/g, '');
    if (!cleanPhone || cleanPhone.length < 9 || cleanPhone.length > 11) {
      setFormError('Vui lòng nhập số điện thoại hợp lệ (9 - 11 chữ số).');
      return;
    }
    if (selectedSeats.length === 0) {
      setFormError('Vui lòng chọn ít nhất 1 vị trí ghế VIP.');
      return;
    }

    setIsSubmitting(true);

    try {
      const code = `HM-${Math.floor(100000 + Math.random() * 900000)}`;
      setBookingCode(code);

      // 1. Lưu vào cơ sở dữ liệu / LocalStorage quản trị nhà xe
      const newBooking = bookingService.addBooking({
        bookingCode: code,
        customerName: customerName.trim(),
        customerPhone: cleanPhone,
        pickupPoint: pickupPoint.trim() || undefined,
        origin: originText,
        destination: destText,
        departureDate: dateText,
        selectedSeats: selectedSeats,
        unitPrice: unitPrice,
        totalPrice: totalPrice,
        status: 'pending',
        telegramNotified: false,
      });

      setCurrentBooking(newBooking);

      // 2. Gửi thông báo tức thì đến Telegram của chủ xe
      if (config.enableTelegramNotify && config.telegramBotToken && config.telegramChatId) {
        const teleResult = await notificationService.sendTelegramNotification(newBooking, config);
        if (teleResult.success) {
          setTelegramStatus('sent');
          bookingService.markTelegramNotified(newBooking.id, true);
        } else {
          setTelegramStatus('disabled');
        }
      } else {
        setTelegramStatus('disabled');
      }

      setIsSuccess(true);
    } catch (err: any) {
      console.error('Lỗi lưu đơn đặt vé:', err);
      setFormError('Có lỗi xảy ra khi xử lý đơn đặt vé. Vui lòng gọi trực tiếp hotline nhà xe!');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyBookingDetails = () => {
    if (!currentBooking) return;
    const text = notificationService.createZaloPrefilledMessage(currentBooking, config);
    navigator.clipboard.writeText(text).then(() => {
      setCopiedText(true);
      setTimeout(() => setCopiedText(false), 3000);
    });
  };

  // Safe early return ONLY after all hooks are evaluated
  if (!isOpen) {
    return null;
  }

  const zaloDirectUrl = currentBooking
    ? notificationService.getZaloDirectUrl(currentBooking, config)
    : `https://zalo.me/${(config.zaloPhone || config.hotline1).replace(/[^0-9]/g, '')}`;

  return (
    <div
      id="booking-modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[9999] bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200"
    >
      <div 
        onClick={(e) => e.stopPropagation()} 
        className="relative w-full max-w-xl bg-[#111726] border border-white/[0.12] rounded-3xl shadow-2xl overflow-hidden my-auto text-white animate-in zoom-in-95 duration-200"
      >
        
        {/* Header Modal */}
        <div className="bg-[#0b0f19] p-5 border-b border-white/[0.08] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-400/20 text-amber-400 border border-amber-500/30 flex items-center justify-center font-bold shrink-0">
              <Bus className="w-5 h-5" />
            </div>
            <div>
              <h3 id="booking-modal-title" className="text-base sm:text-lg font-black text-white">
                {isSuccess ? 'Đặt Vé Giữ Chỗ Thành Công!' : `Đặt Vé Xe Limousine ${config.brandName}`}
              </h3>
              <p className="text-xs text-amber-400/90 font-medium">
                {isSuccess ? 'Mã đặt chỗ của bạn đã được ghi nhận' : `${config.vehicleModel} ${config.licensePlate} (${config.subTitle})`}
              </p>
            </div>
          </div>
          <button
            id="btn-close-booking-modal"
            type="button"
            onClick={onClose}
            aria-label="Đóng cửa sổ đặt vé"
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Nội dung Modal */}
        <div className="p-5 sm:p-6 max-h-[85vh] overflow-y-auto">
          {isSuccess ? (
            /* Màn hình thông báo thành công tích hợp Telegram & Zalo */
            <div className="text-center py-2 space-y-4">
              <div className="w-16 h-16 rounded-3xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/10">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <h4 className="text-xl font-black text-white">Xác Nhận Giữ Chỗ Thành Công!</h4>
              <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto leading-relaxed">
                Cảm ơn quý khách <strong className="text-white">{customerName}</strong>. Thông tin vé đã được lưu vào hệ thống điều hành của <strong className="text-amber-400">Nhà xe {config.brandName}</strong>.
              </p>

              {/* Huy hiệu thông báo cho chủ xe */}
              <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-semibold">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  Đã ghi nhận trên hệ thống nhà xe
                </span>
                {telegramStatus === 'sent' && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-500/15 border border-sky-500/30 text-sky-400 font-semibold">
                    <Send className="w-3 h-3" />
                    Đã bắn thông báo về Telegram chủ xe
                  </span>
                )}
              </div>

              {/* Thông tin vé tóm tắt */}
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
                {pickupPoint && (
                  <div className="flex justify-between items-start gap-2">
                    <span className="text-slate-400 shrink-0">Điểm đón:</span>
                    <span className="text-white font-medium text-right">{pickupPoint}</span>
                  </div>
                )}
                <div className="flex justify-between items-center pt-2.5 border-t border-white/[0.08] text-sm">
                  <span className="text-slate-300 font-medium">Tổng tiền vé niêm yết:</span>
                  <span className="font-black text-amber-400 text-base">{totalPrice.toLocaleString('vi-VN')} đ</span>
                </div>
              </div>

              {/* Khối Thanh Toán Chuyển Khoản Nhanh VietQR / QR Riêng */}
              <div className="p-4 rounded-2xl bg-[#0d1527] border border-amber-400/30 max-w-md mx-auto text-left space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-white/[0.08]">
                  <div className="flex items-center gap-2 text-amber-400 font-extrabold text-xs">
                    <QrCode className="w-4 h-4" />
                    <span>
                      {config.qrType === 'custom' && config.customQrUrl
                        ? 'Quét Mã QR Nhà Xe Để Chuyển Khoản:'
                        : 'Quét Mã VietQR Chuyển Khoản Nhanh:'}
                    </span>
                  </div>
                  <span className="text-[10px] bg-amber-400/10 text-amber-300 font-bold px-2 py-0.5 rounded border border-amber-400/20">
                    {config.qrType === 'custom' && config.customQrUrl ? 'QR Nhà Xe' : 'Napas 24/7'}
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-4">
                  {/* Ảnh Mã QR (Tự động VietQR hoặc Ảnh riêng chủ xe tải lên) */}
                  <div className="bg-white p-2 rounded-xl shadow-md shrink-0 w-32 h-32 sm:w-36 sm:h-36 flex items-center justify-center overflow-hidden">
                    <img
                      src={
                        config.qrType === 'custom' && config.customQrUrl
                          ? config.customQrUrl
                          : `https://img.vietqr.io/image/${config.bankId || 'MB'}-${config.bankAccountNumber || '0981524444'}-compact2.png?amount=${totalPrice}&addInfo=${encodeURIComponent(bookingCode + ' ' + (customerPhone ? customerPhone.replace(/[^0-9]/g, '') : ''))}&accountName=${encodeURIComponent(config.bankAccountName || 'NHA XE HONG MANH')}`
                      }
                      alt="Mã QR thanh toán vé xe Hồng Mạnh"
                      className="w-full h-full object-contain"
                    />
                  </div>

                  {/* Chi tiết tài khoản ngân hàng */}
                  <div className="flex-1 space-y-2 text-xs w-full">
                    <div>
                      <span className="text-slate-400 block text-[11px]">Ngân hàng:</span>
                      <span className="font-bold text-white">{config.bankName || 'MBBank'} ({config.bankId || 'MB'})</span>
                    </div>

                    <div className="flex items-center justify-between gap-1">
                      <div>
                        <span className="text-slate-400 block text-[11px]">Số tài khoản:</span>
                        <span className="font-mono font-bold text-amber-400 text-sm">{config.bankAccountNumber || '0981524444'}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(config.bankAccountNumber || '0981524444');
                          setCopiedBank(true);
                          setTimeout(() => setCopiedBank(false), 2500);
                        }}
                        className="px-2 py-1 rounded bg-white/[0.08] hover:bg-white/[0.15] text-[11px] text-slate-200 flex items-center gap-1 cursor-pointer border border-white/[0.1]"
                      >
                        {copiedBank ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedBank ? 'Đã chép' : 'Chép STK'}</span>
                      </button>
                    </div>

                    <div>
                      <span className="text-slate-400 block text-[11px]">Chủ tài khoản:</span>
                      <span className="font-bold text-white uppercase">{config.bankAccountName || 'NHA XE HONG MANH'}</span>
                    </div>

                    <div className="flex items-center justify-between gap-1 pt-1 border-t border-white/[0.06]">
                      <div>
                        <span className="text-slate-400 block text-[11px]">Cú pháp:</span>
                        <span className="font-mono font-bold text-sky-400">{bookingCode}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(`${bookingCode} ${customerPhone.replace(/[^0-9]/g, '')}`);
                          setCopiedTransferInfo(true);
                          setTimeout(() => setCopiedTransferInfo(false), 2500);
                        }}
                        className="px-2 py-1 rounded bg-white/[0.08] hover:bg-white/[0.15] text-[11px] text-slate-200 flex items-center gap-1 cursor-pointer border border-white/[0.1]"
                      >
                        {copiedTransferInfo ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedTransferInfo ? 'Đã chép' : 'Chép cú pháp'}</span>
                      </button>
                    </div>
                  </div>
                </div>

                <p className="text-[10px] text-slate-400 italic text-center sm:text-left">
                  * Mở ứng dụng ngân hàng quét mã để chuyển khoản chính xác số tiền {totalPrice.toLocaleString('vi-VN')} đ.
                </p>
              </div>

              {/* Khối Gửi Zalo Trực Tiếp Cho Chủ Xe (Rất Tiện Lợi & Chuẩn Xác) */}
              <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-900/30 to-indigo-950/40 border border-blue-500/30 max-w-md mx-auto text-left space-y-3">
                <div className="flex items-center gap-2 text-sky-400 font-bold text-xs">
                  <MessageSquare className="w-4 h-4" />
                  <span>Xác Nhận Nhanh Qua Zalo Chủ Xe:</span>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  Bấm nút bên dưới để gửi tin nhắn thông tin vé đã soạn sẵn trực tiếp tới Zalo nhà xe <strong>{config.brandName} ({config.zaloPhone || config.hotline1})</strong>:
                </p>
                <div className="flex flex-col sm:flex-row gap-2">
                  <a
                    href={zaloDirectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    id="btn-send-booking-zalo"
                    className="flex-1 py-2.5 px-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-black text-xs flex items-center justify-center gap-2 transition-all shadow-md shadow-blue-600/30"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Mở Zalo Gửi Vé Ngay</span>
                    <ExternalLink className="w-3 h-3 opacity-70" />
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyBookingDetails}
                    className="py-2.5 px-3 rounded-xl bg-white/[0.08] hover:bg-white/[0.12] text-slate-200 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors border border-white/[0.1] cursor-pointer"
                  >
                    {copiedText ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-400">Đã chép!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Sao chép</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Nút Gọi Điện & Đóng */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <a
                  href={`tel:${config.hotline1.replace(/[^0-9]/g, '')}`}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-amber-400 text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center gap-2 hover:bg-amber-300 transition-colors shadow-lg shadow-amber-500/25 cursor-pointer"
                >
                  <Phone className="w-4 h-4" />
                  <span>Gọi Hotline {config.hotline1}</span>
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full sm:w-auto px-5 py-3 rounded-xl bg-white/[0.06] text-slate-300 font-bold text-xs hover:bg-white/[0.1] transition-colors cursor-pointer"
                >
                  Hoàn Tất & Đóng
                </button>
              </div>
            </div>
          ) : (
            /* Form Đặt Vé Trực Quan */
            <form onSubmit={handleBookingSubmit} className="space-y-4">
              
              {/* Tóm tắt lộ trình & Ngày khởi hành với input trực quan */}
              <div className="p-3.5 rounded-2xl bg-[#090d16] border border-white/[0.08] flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-amber-400 shrink-0" />
                  <span className="text-white font-bold">{originText}</span>
                  <span className="text-slate-500">➔</span>
                  <span className="text-white font-bold">{destText}</span>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1.5 bg-white/[0.05] px-2.5 py-1 rounded-xl border border-white/[0.1]">
                    <Calendar className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <label className="text-[11px] text-slate-300 font-semibold shrink-0">Ngày đi:</label>
                    <input
                      type="date"
                      min={todayStr}
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      className="bg-transparent text-white font-bold text-xs focus:outline-none cursor-pointer"
                    />
                  </div>
                  <div className="hidden sm:flex items-center gap-1 text-emerald-400 text-[11px] font-semibold">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Đón tận nhà</span>
                  </div>
                </div>
              </div>

              {cabins.filter((c) => c.available).length === 0 && (
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>Chuyến xe ngày {selectedDate} hiện đã kín chỗ. Vui lòng chọn ngày khác hoặc liên hệ hotline <strong>{config.hotline1}</strong>!</span>
                </div>
              )}

              {/* Sơ đồ chọn ghế VIP trực quan dạng Cabin Hạng Thương Gia */}
              <div className="p-4 rounded-2xl bg-[#090d16] border border-white/[0.08]">
                <div className="flex items-center justify-between mb-3 pb-2 border-b border-white/[0.06]">
                  <label className="text-xs font-extrabold text-slate-200 flex items-center gap-1.5">
                    <Armchair className="w-4 h-4 text-amber-400" /> {seatConfig.title} ({seatConfig.subtitle || config.licensePlate})
                  </label>
                  <span className="text-[11px] font-bold text-amber-400 bg-amber-500/15 px-2 py-0.5 rounded-md border border-amber-500/30">
                    Đã chọn: {selectedSeats.length > 0 ? selectedSeats.join(', ') : 'Chưa chọn'}
                  </span>
                </div>

                {/* Giả lập buồng lái tài xế */}
                <div className="flex items-center justify-between px-4 py-2 rounded-xl bg-white/[0.03] border border-white/[0.05] text-[11px] text-slate-400 mb-3">
                  <span className="flex items-center gap-1.5 font-medium">
                    <Bus className="w-3.5 h-3.5 text-slate-500" /> {seatConfig.driverCabinLabel || 'Buồng lái tài xế & Cửa kính trước'}
                  </span>
                  <span className="text-[10px] text-emerald-400 font-semibold px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20">
                    {seatConfig.doorLabel || 'Cửa lên xuống'}
                  </span>
                </div>

                {/* Cabin Seats Grid (Mặc định 16 ghế - 4 cột) */}
                <div className="grid grid-cols-4 gap-2 sm:gap-2.5">
                  {cabins.map((cabin) => {
                    const isSelected = selectedSeats.includes(cabin.id);
                    return (
                      <button
                        key={cabin.id}
                        type="button"
                        onClick={() => toggleSeat(cabin.id, cabin.available)}
                        disabled={!cabin.available}
                        title={cabin.isMaintenance ? 'Ghế đang khóa bảo trì' : cabin.isBooked ? 'Ghế đã có khách đặt' : cabin.name}
                        className={`relative p-2 sm:p-2.5 rounded-2xl text-center border transition-all duration-200 cursor-pointer flex flex-col items-center justify-center ${
                          !cabin.available
                            ? cabin.isMaintenance
                              ? 'bg-rose-500/10 border-rose-500/20 text-rose-300/50 cursor-not-allowed opacity-60'
                              : 'bg-black/40 border-white/[0.04] text-slate-600 cursor-not-allowed opacity-50'
                            : isSelected
                            ? 'bg-gradient-to-b from-amber-300 via-amber-400 to-amber-500 text-slate-950 border-amber-300 font-black shadow-lg shadow-amber-500/30 scale-[1.03]'
                            : 'bg-[#101726] border-white/[0.09] hover:border-amber-400/50 hover:bg-[#151f33] text-slate-200 shadow-sm'
                        }`}
                      >
                        <Armchair className={`w-4 h-4 sm:w-5 sm:h-5 mb-1 ${isSelected ? 'text-slate-950 stroke-[2.5]' : cabin.available ? 'text-amber-400' : cabin.isMaintenance ? 'text-rose-400/60' : 'text-slate-600'}`} />
                        <div className="font-extrabold text-xs tracking-tight">{cabin.id}</div>
                        <div className={`text-[9px] sm:text-[10px] font-medium mt-0.5 ${isSelected ? 'text-slate-950 font-bold' : 'text-slate-400'}`}>
                          {cabin.available ? (isSelected ? 'Đã chọn' : 'Còn trống') : cabin.isMaintenance ? 'Bảo trì' : 'Đã đặt'}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Chú thích màu sắc */}
                <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 mt-3 pt-2.5 border-t border-white/[0.06] text-[10px] sm:text-[11px] text-slate-400">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-md bg-[#101726] border border-white/[0.2]" /> Còn trống
                  </span>
                  <span className="flex items-center gap-1.5 text-amber-400 font-medium">
                    <span className="w-2.5 h-2.5 rounded-md bg-amber-400 border border-amber-300" /> Đang chọn
                  </span>
                  <span className="flex items-center gap-1.5 text-slate-500">
                    <span className="w-2.5 h-2.5 rounded-md bg-black/50 border border-white/[0.05]" /> Đã đặt
                  </span>
                  <span className="flex items-center gap-1.5 text-rose-400/80">
                    <span className="w-2.5 h-2.5 rounded-md bg-rose-500/30 border border-rose-500/50" /> Bảo trì
                  </span>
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
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.12] text-white text-xs sm:text-sm focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 transition-all shadow-inner"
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
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.12] text-white text-xs sm:text-sm focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 transition-all shadow-inner"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1 flex items-center justify-between">
                  <span>Địa chỉ đón tận nhà (hoặc điểm hẹn dọc QL19)</span>
                  <span className="text-[10px] text-emerald-400 font-medium">Miễn phí đón trả</span>
                </label>
                <input
                  type="text"
                  placeholder="Ví dụ: 32A Nguyễn Trãi, Ia Kha hoặc đón tại BV Đa Khoa Gia Lai..."
                  value={pickupPoint}
                  onChange={(e) => setPickupPoint(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.12] text-white text-xs sm:text-sm focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 transition-all shadow-inner"
                />
              </div>

              {/* Thông báo lỗi nếu có */}
              {formError && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Tạm tính & Nút Đặt */}
              <div className="pt-3 border-t border-white/[0.08] flex items-center justify-between gap-3">
                <div>
                  <span className="text-xs text-slate-400 block">Tạm tính ({selectedSeats.length} vé):</span>
                  <span className="text-xl font-black text-amber-400">
                    {totalPrice.toLocaleString('vi-VN')} đ
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  id="btn-modal-submit-booking"
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-black text-xs sm:text-sm shadow-lg shadow-amber-500/25 transition-all cursor-pointer transform hover:-translate-y-0.5 disabled:opacity-50"
                >
                  {isSubmitting ? 'Đang Xử Lý...' : 'Xác Nhận Giữ Chỗ'}
                </button>
              </div>
            </form>
          )}
        </div>

      </div>
    </div>
  );
};
