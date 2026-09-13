import React, { useState, useEffect } from 'react';
import { BookingRecord, BookingStatus, CompanyConfig } from '../../types';
import { bookingService } from '../../services/bookingService';
import { notificationService } from '../../services/notificationService';
import { configService } from '../../services/configService';
import {
  Search,
  Phone,
  MessageSquare,
  CheckCircle2,
  Clock,
  XCircle,
  Trash2,
  Calendar,
  MapPin,
  Send,
  AlertCircle,
  RefreshCw,
  Filter,
  Check,
  Armchair,
  ExternalLink,
  Cloud,
  CloudDownload
} from 'lucide-react';

export const AdminBookingsTab: React.FC = () => {
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [config, setConfig] = useState<CompanyConfig>(configService.getConfig());
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | BookingStatus>('all');
  const [testTeleLoading, setTestTeleLoading] = useState(false);
  const [testTeleMessage, setTestTeleMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [syncCloudLoading, setSyncCloudLoading] = useState(false);
  const [syncCloudMsg, setSyncCloudMsg] = useState<string | null>(null);

  useEffect(() => {
    const unsubBooking = bookingService.subscribe((data) => setBookings(data));
    const unsubConfig = configService.subscribe((data) => setConfig(data));
    return () => {
      unsubBooking();
      unsubConfig();
    };
  }, []);

  const stats = bookingService.getStats();

  const filteredBookings = bookings.filter((b) => {
    const matchesStatus = statusFilter === 'all' || b.status === statusFilter;
    const query = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !query ||
      b.bookingCode.toLowerCase().includes(query) ||
      b.customerName.toLowerCase().includes(query) ||
      b.customerPhone.includes(query) ||
      (b.pickupPoint && b.pickupPoint.toLowerCase().includes(query));
    return matchesStatus && matchesSearch;
  });

  const handleStatusChange = (id: string, newStatus: BookingStatus) => {
    bookingService.updateStatus(id, newStatus);
  };

  const handleDelete = (id: string, code: string) => {
    if (window.confirm(`Bạn có chắc chắn muốn xóa đơn đặt vé ${code} không?`)) {
      bookingService.deleteBooking(id);
    }
  };

  const handleClearAll = () => {
    if (bookings.length === 0) return;
    if (
      window.confirm(
        'Bạn có chắc chắn muốn XÓA TẤT CẢ các đơn đặt vé không? Thao tác này sẽ dọn sạch toàn bộ danh sách vé và không thể phục hồi.'
      )
    ) {
      bookingService.clearAllBookings();
    }
  };

  const handleSendTestTelegram = async () => {
    setTestTeleLoading(true);
    setTestTeleMessage(null);
    try {
      const res = await notificationService.sendTestTelegram(
        config.telegramBotToken || '',
        config.telegramChatId || '',
        config
      );
      if (res.success) {
        setTestTeleMessage({ type: 'success', text: res.message || 'Gửi thử nghiệm thành công!' });
      } else {
        setTestTeleMessage({ type: 'error', text: res.error || 'Gửi thử nghiệm thất bại.' });
      }
    } catch (err: any) {
      setTestTeleMessage({ type: 'error', text: err?.message || 'Lỗi mạng khi kết nối Telegram.' });
    } finally {
      setTestTeleLoading(false);
    }
  };

  const handleSyncCloud = async () => {
    setSyncCloudLoading(true);
    setSyncCloudMsg(null);
    try {
      const count = await bookingService.syncFromCloud();
      setSyncCloudMsg(`Đã đồng bộ xong! Nhận được ${count} đơn vé từ Cloud.`);
      setTimeout(() => setSyncCloudMsg(null), 3500);
    } catch (e: any) {
      setSyncCloudMsg('Chưa cấu hình hoặc lỗi kết nối Supabase Cloud.');
      setTimeout(() => setSyncCloudMsg(null), 3500);
    } finally {
      setSyncCloudLoading(false);
    }
  };

  const getStatusBadge = (status: BookingStatus) => {
    switch (status) {
      case 'pending':
        return (
          <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center gap-1">
            <Clock className="w-3 h-3" /> Chờ gọi xác nhận
          </span>
        );
      case 'confirmed':
        return (
          <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> Đã chốt vé
          </span>
        );
      case 'completed':
        return (
          <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-blue-500/20 text-blue-400 border border-blue-500/30 flex items-center gap-1">
            <Check className="w-3 h-3" /> Hoàn thành
          </span>
        );
      case 'cancelled':
        return (
          <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-red-500/20 text-red-400 border border-red-500/30 flex items-center gap-1">
            <XCircle className="w-3 h-3" /> Đã hủy
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Thanh Điều Khiển Tích Hợp Cloud & Telegram */}
      <div className="p-4 rounded-2xl bg-[#111726] border border-white/[0.08] flex flex-wrap items-center justify-between gap-3 shadow-lg">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs font-bold text-white">Quản Lý & Tiếp Nhận Đơn Vé Trực Tuyến</span>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Nút Xóa Sạch Tất Cả Đơn (Chỉ hiện khi có đơn) */}
          {bookings.length > 0 && (
            <button
              type="button"
              onClick={handleClearAll}
              className="px-3.5 py-2 rounded-xl bg-red-600/20 hover:bg-red-600/30 text-red-400 border border-red-500/30 font-bold text-xs flex items-center gap-1.5 transition-all shadow-md cursor-pointer"
              title="Xóa sạch toàn bộ các đơn đặt vé"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Xóa Sạch Tất Cả ({bookings.length})</span>
            </button>
          )}

          {/* Nút Đồng Bộ Supabase */}
          <button
            type="button"
            onClick={handleSyncCloud}
            disabled={syncCloudLoading}
            className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold text-xs flex items-center gap-1.5 transition-all shadow-md cursor-pointer"
            title="Đồng bộ đơn đặt vé từ máy chủ đám mây Supabase"
          >
            {syncCloudLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <CloudDownload className="w-3.5 h-3.5" />}
            <span>{syncCloudLoading ? 'Đang tải...' : 'Đồng Bộ Cloud'}</span>
          </button>

          {/* Nút Test Telegram */}
          <button
            type="button"
            onClick={handleSendTestTelegram}
            disabled={testTeleLoading || !config.telegramBotToken}
            className="px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-40 text-white font-bold text-xs flex items-center gap-1.5 transition-all shadow-md cursor-pointer"
            title="Gửi tin nhắn thử nghiệm tới Telegram của bạn"
          >
            {testTeleLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
            <span>Test Telegram</span>
          </button>
        </div>
      </div>

      {/* Thông báo kết quả thao tác nếu có */}
      {(syncCloudMsg || testTeleMessage) && (
        <div className="space-y-2">
          {syncCloudMsg && (
            <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs flex items-center gap-2">
              <Cloud className="w-4 h-4 shrink-0" />
              <span>{syncCloudMsg}</span>
            </div>
          )}
          {testTeleMessage && (
            <div
              className={`p-3 rounded-xl text-xs flex items-center gap-2 border ${
                testTeleMessage.type === 'success'
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                  : 'bg-red-500/10 border-red-500/30 text-red-400'
              }`}
            >
              {testTeleMessage.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{testTeleMessage.text}</span>
            </div>
          )}
        </div>
      )}

      {/* Thẻ Thống Kê Nhanh */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-[#111726] border border-white/[0.08] shadow-lg">
          <div className="text-xs text-slate-400 font-medium">Tổng Đơn Đặt Vé</div>
          <div className="text-2xl font-black text-white mt-1">{stats.total}</div>
          <div className="text-[11px] text-slate-500 mt-1">Từ website chính thức</div>
        </div>

        <div className="p-5 rounded-2xl bg-amber-500/10 border border-amber-500/20 shadow-lg">
          <div className="text-xs text-amber-300 font-medium flex items-center justify-between">
            <span>Cần Gọi Xác Nhận</span>
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
          </div>
          <div className="text-2xl font-black text-amber-400 mt-1">{stats.pending}</div>
          <div className="text-[11px] text-amber-300/70 mt-1">Khách mới đặt giữ chỗ</div>
        </div>

        <div className="p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 shadow-lg">
          <div className="text-xs text-emerald-300 font-medium">Đã Xác Nhận Đi</div>
          <div className="text-2xl font-black text-emerald-400 mt-1">{stats.confirmed}</div>
          <div className="text-[11px] text-emerald-300/70 mt-1">Đã chốt giờ đón tận nhà</div>
        </div>

        <div className="p-5 rounded-2xl bg-blue-500/10 border border-blue-500/20 shadow-lg">
          <div className="text-xs text-blue-300 font-medium">Doanh Thu Dự Kiến</div>
          <div className="text-2xl font-black text-blue-400 mt-1">
            {stats.totalRevenue.toLocaleString('vi-VN')} đ
          </div>
          <div className="text-[11px] text-blue-300/70 mt-1">Vé đã chốt & hoàn thành</div>
        </div>
      </div>

      {/* Thanh Công Cụ & Bộ Lọc */}
      <div className="p-4 rounded-2xl bg-[#111726] border border-white/[0.08] flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Tìm theo tên, SĐT, mã vé..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#090d16] border border-white/[0.1] text-white text-xs placeholder-slate-500 focus:outline-none focus:border-amber-400 transition-colors"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
          <span className="text-xs text-slate-400 flex items-center gap-1 shrink-0">
            <Filter className="w-3.5 h-3.5" /> Lọc:
          </span>
          {(['all', 'pending', 'confirmed', 'completed', 'cancelled'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                statusFilter === st
                  ? 'bg-amber-400 text-slate-950 font-black'
                  : 'bg-white/[0.04] text-slate-400 hover:text-white hover:bg-white/[0.08]'
              }`}
            >
              {st === 'all' && 'Tất cả'}
              {st === 'pending' && `Chờ gọi (${stats.pending})`}
              {st === 'confirmed' && `Đã chốt (${stats.confirmed})`}
              {st === 'completed' && `Hoàn thành (${stats.completed})`}
              {st === 'cancelled' && `Hủy (${stats.cancelled})`}
            </button>
          ))}
        </div>
      </div>

      {/* Danh Sách Đơn Đặt Vé */}
      <div className="space-y-3">
        {bookings.length === 0 ? (
          <div className="p-12 rounded-2xl bg-[#111726] border border-white/[0.08] text-center space-y-3 shadow-lg">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div className="text-base font-bold text-white">Chưa Có Đơn Đặt Vé Nào</div>
            <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
              Hệ thống đã dọn sạch toàn bộ dữ liệu mẫu. Website đang trong trạng thái sẵn sàng tiếp nhận đơn đặt vé trực tuyến 24/7 từ khách hàng. Khi có khách đặt vé, đơn sẽ lập tức xuất hiện tại đây.
            </p>
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="p-10 rounded-2xl bg-[#111726] border border-white/[0.08] text-center text-slate-400">
            <Clock className="w-10 h-10 mx-auto text-slate-600 mb-2" />
            <p className="text-sm font-medium">Không tìm thấy đơn đặt vé nào phù hợp với bộ lọc/tìm kiếm.</p>
          </div>
        ) : (
          filteredBookings.map((booking) => (
            <div
              key={booking.id}
              className="p-5 rounded-2xl bg-[#111726] border border-white/[0.08] hover:border-white/[0.15] transition-all shadow-md space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] pb-3">
                <div className="flex items-center gap-3">
                  <span className="font-mono font-black text-amber-400 text-base">{booking.bookingCode}</span>
                  {getStatusBadge(booking.status)}
                  {booking.telegramNotified && (
                    <span className="text-[10px] px-2 py-0.5 rounded bg-sky-500/15 text-sky-400 border border-sky-500/20 flex items-center gap-1">
                      <Send className="w-2.5 h-2.5" /> Telegram Đã Báo
                    </span>
                  )}
                </div>

                <div className="text-xs text-slate-400 flex items-center gap-2">
                  <span>Đặt lúc: {new Date(booking.createdAt).toLocaleString('vi-VN')}</span>
                  <button
                    onClick={() => handleDelete(booking.id, booking.bookingCode)}
                    className="p-1 text-slate-500 hover:text-red-400 transition-colors cursor-pointer"
                    title="Xóa đơn vé"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Thông tin khách hàng & Chuyến đi */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                {/* Cột 1: Thông tin khách & Nút liên hệ */}
                <div className="space-y-1.5 bg-[#090d16] p-3.5 rounded-xl border border-white/[0.06]">
                  <div className="text-slate-400 text-[11px] font-semibold uppercase">Thông tin hành khách:</div>
                  <div className="text-white font-bold text-sm">{booking.customerName}</div>
                  <div className="text-amber-400 font-mono font-bold text-sm">{booking.customerPhone}</div>

                  {/* 2 Nút Hành Động Gọi Điện & Chat Zalo Trực Tiếp */}
                  <div className="pt-2 flex items-center gap-2">
                    <a
                      href={`tel:${booking.customerPhone.replace(/[^0-9]/g, '')}`}
                      className="flex-1 py-1.5 px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1 transition-colors shadow-sm cursor-pointer"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>Gọi Khách</span>
                    </a>
                    <a
                      href={`https://zalo.me/${booking.customerPhone.replace(/[^0-9]/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 py-1.5 px-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center justify-center gap-1 transition-colors shadow-sm cursor-pointer"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Chat Zalo</span>
                    </a>
                  </div>
                </div>

                {/* Cột 2: Lộ trình & Ghế VIP */}
                <div className="space-y-1.5 bg-[#090d16] p-3.5 rounded-xl border border-white/[0.06]">
                  <div className="text-slate-400 text-[11px] font-semibold uppercase">Lộ trình & Ghế VIP:</div>
                  <div className="flex items-center gap-1.5 text-white font-bold">
                    <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>{booking.origin} ➔ {booking.destination}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-300">
                    <Calendar className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>Ngày đi: <strong>{booking.departureDate}</strong></span>
                  </div>
                  <div className="flex items-center gap-1.5 text-amber-300 font-bold">
                    <Armchair className="w-3.5 h-3.5 shrink-0" />
                    <span>Ghế: {booking.selectedSeats.join(', ')} ({booking.selectedSeats.length} vé)</span>
                  </div>
                </div>

                {/* Cột 3: Điểm đón tận nhà & Giá vé & Đổi trạng thái */}
                <div className="space-y-2 bg-[#090d16] p-3.5 rounded-xl border border-white/[0.06] flex flex-col justify-between">
                  <div>
                    <div className="text-slate-400 text-[11px] font-semibold uppercase">Điểm đón tận nhà:</div>
                    <div className="text-slate-200 mt-0.5">
                      {booking.pickupPoint || 'Chưa cung cấp (hỏi khi gọi)'}
                    </div>
                    <div className="text-amber-400 font-black text-sm mt-1">
                      Tổng tiền: {booking.totalPrice.toLocaleString('vi-VN')} đ
                    </div>
                  </div>

                  {/* Đổi trạng thái */}
                  <div className="pt-2 border-t border-white/[0.06] flex items-center gap-2">
                    <span className="text-[11px] text-slate-400">Trạng thái:</span>
                    <select
                      value={booking.status}
                      onChange={(e) => handleStatusChange(booking.id, e.target.value as BookingStatus)}
                      className="px-2 py-1 rounded bg-[#111726] border border-white/[0.15] text-xs font-semibold text-white focus:outline-none cursor-pointer"
                    >
                      <option value="pending">Chờ gọi</option>
                      <option value="confirmed">Đã chốt vé</option>
                      <option value="completed">Hoàn thành</option>
                      <option value="cancelled">Hủy vé</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Khu Vực Cài Đặt & Thử Nghiệm Bắn Tin Nhắn Telegram */}
      <div className="p-5 rounded-2xl bg-gradient-to-br from-[#111726] to-[#0c101b] border border-sky-500/20 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-500/20 text-sky-400 border border-sky-500/30 flex items-center justify-center">
              <Send className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm sm:text-base font-black text-white flex items-center gap-2">
                <span>Cổng Báo Đặt Vé Qua Telegram & Zalo</span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-bold">
                  Miễn phí 100%
                </span>
              </h4>
              <p className="text-xs text-slate-400">
                Thông tin khách đặt vé sẽ tự động rung chuông báo về điện thoại chủ xe và mở Zalo soạn sẵn
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSendTestTelegram}
            disabled={testTeleLoading || !config.telegramBotToken || !config.telegramChatId}
            className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-md shadow-sky-600/20"
          >
            {testTeleLoading ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Đang gửi thử...</span>
              </>
            ) : (
              <>
                <Send className="w-3.5 h-3.5" />
                <span>Bắn Tin Nhắn Thử Tới Telegram</span>
              </>
            )}
          </button>
        </div>

        {/* Thông báo kết quả test */}
        {testTeleMessage && (
          <div
            className={`p-3 rounded-xl text-xs flex items-center gap-2 border ${
              testTeleMessage.type === 'success'
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                : 'bg-red-500/10 border-red-500/30 text-red-400'
            }`}
          >
            {testTeleMessage.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{testTeleMessage.text}</span>
          </div>
        )}

        {/* Trạng thái cấu hình Telegram hiện tại */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-[#090d16] border border-white/[0.06]">
            <span className="text-slate-400 block mb-1">Số Zalo nhận vé:</span>
            <span className="font-bold text-amber-400 text-sm">
              {config.zaloPhone || config.hotline1}
            </span>
          </div>

          <div className="p-3 rounded-xl bg-[#090d16] border border-white/[0.06]">
            <span className="text-slate-400 block mb-1">Telegram Bot Token:</span>
            <span className="font-mono text-slate-300 truncate block">
              {config.telegramBotToken ? '••••••••' + config.telegramBotToken.slice(-6) : 'Chưa nhập (vào Cài Đặt để cấu hình)'}
            </span>
          </div>

          <div className="p-3 rounded-xl bg-[#090d16] border border-white/[0.06]">
            <span className="text-slate-400 block mb-1">Telegram Chat ID:</span>
            <span className="font-mono text-slate-300">
              {config.telegramChatId || 'Chưa nhập (vào Cài Đặt để cấu hình)'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
