import React, { useState, useEffect } from 'react';
import { CompanyConfig } from '../../types';
import { configService, DEFAULT_COMPANY_CONFIG } from '../../services/configService';
import { notificationService } from '../../services/notificationService';
import { 
  Settings, 
  Phone, 
  Bus, 
  MapPin, 
  Clock, 
  Mail, 
  DollarSign, 
  CheckCircle2, 
  AlertCircle, 
  RotateCcw,
  Save,
  Bell,
  Send,
  MessageSquare,
  ExternalLink,
  RefreshCw
} from 'lucide-react';

export const AdminSettingsTab: React.FC = () => {
  const [config, setConfig] = useState<CompanyConfig>(configService.getConfig());
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isTestingTelegram, setIsTestingTelegram] = useState(false);
  const [testTeleStatus, setTestTeleStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    const unsub = configService.subscribe((updated) => {
      setConfig(updated);
    });
    return () => unsub();
  }, []);

  const handleTestTelegram = async () => {
    setIsTestingTelegram(true);
    setTestTeleStatus(null);
    try {
      const res = await notificationService.sendTestTelegram(
        config.telegramBotToken || '',
        config.telegramChatId || '',
        config
      );
      if (res.success) {
        setTestTeleStatus({ type: 'success', message: res.message || 'Gửi thử thành công!' });
      } else {
        setTestTeleStatus({ type: 'error', message: res.error || 'Gửi thử thất bại.' });
      }
    } catch (err: any) {
      setTestTeleStatus({ type: 'error', message: err?.message || 'Lỗi mạng khi kết nối Telegram.' });
    } finally {
      setIsTestingTelegram(false);
    }
  };

  const handleChange = (field: keyof CompanyConfig, value: any) => {
    setConfig((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      configService.updateConfig(config);
      setSuccessMsg('Đã lưu tất cả thông tin cài đặt nhà xe thành công! Toàn bộ website đã được cập nhật.');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      setErrorMsg('Đã xảy ra lỗi khi lưu thông tin. Vui lòng thử lại.');
      setTimeout(() => setErrorMsg(''), 4000);
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = () => {
    if (window.confirm('Bạn có chắc muốn đặt lại toàn bộ thông tin nhà xe về mặc định ban đầu không?')) {
      const def = configService.resetDefaultConfig();
      setConfig(def);
      setSuccessMsg('Đã khôi phục cài đặt nhà xe về mặc định!');
      setTimeout(() => setSuccessMsg(''), 4000);
    }
  };

  return (
    <div className="space-y-6">
      {/* Thông báo */}
      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs sm:text-sm font-bold flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="p-4 rounded-2xl bg-red-500/20 border border-red-500/30 text-red-300 text-xs sm:text-sm font-bold flex items-center gap-2 animate-in fade-in">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#111726] p-5 rounded-3xl border border-white/[0.08]">
        <div>
          <h3 className="text-lg font-black text-white flex items-center gap-2">
            <Settings className="w-5 h-5 text-amber-400" />
            <span>Cài Đặt Toàn Diện Nhà Xe & Giá Vé</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Thay đổi số hotline, biển số xe, bến bãi, thông báo đầu trang và giá vé niêm yết trên toàn bộ website.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleReset}
            className="px-3.5 py-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-slate-400 hover:text-white border border-white/[0.08] text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Khôi phục gốc</span>
          </button>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        
        {/* Nhóm 1: Nhận Diện Thương Hiệu & Xe */}
        <div className="p-6 rounded-3xl bg-[#111726] border border-white/[0.08] space-y-4">
          <h4 className="text-sm font-black text-white flex items-center gap-2 pb-3 border-b border-white/[0.08]">
            <Bus className="w-4 h-4 text-amber-400" />
            <span>1. Nhận Diện Thương Hiệu & Xe Đại Diện</span>
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div>
              <label className="block font-bold text-slate-300 mb-1">Tên Nhà Xe</label>
              <input
                type="text"
                required
                value={config.brandName}
                onChange={(e) => handleChange('brandName', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.12] text-white focus:border-amber-400"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-300 mb-1">Khẩu hiệu / Phụ đề</label>
              <input
                type="text"
                value={config.subTitle}
                onChange={(e) => handleChange('subTitle', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.12] text-white focus:border-amber-400"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-300 mb-1">Biển kiểm soát xe VIP</label>
              <input
                type="text"
                required
                value={config.licensePlate}
                onChange={(e) => handleChange('licensePlate', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.12] text-white focus:border-amber-400"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-300 mb-1">Dòng xe đại diện</label>
              <input
                type="text"
                value={config.vehicleModel}
                onChange={(e) => handleChange('vehicleModel', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.12] text-white focus:border-amber-400"
              />
            </div>
          </div>
        </div>

        {/* Nhóm 2: Liên Hệ Tổng Đài & Hotline */}
        <div className="p-6 rounded-3xl bg-[#111726] border border-white/[0.08] space-y-4">
          <h4 className="text-sm font-black text-white flex items-center gap-2 pb-3 border-b border-white/[0.08]">
            <Phone className="w-4 h-4 text-amber-400" />
            <span>2. Hotline Đặt Vé & Kênh Liên Hệ Trực Tiếp</span>
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div>
              <label className="block font-bold text-slate-300 mb-1">Hotline Chính *</label>
              <input
                type="text"
                required
                value={config.hotline1}
                onChange={(e) => handleChange('hotline1', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.12] text-white focus:border-amber-400 font-bold"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-300 mb-1">Hotline Phụ</label>
              <input
                type="text"
                value={config.hotline2}
                onChange={(e) => handleChange('hotline2', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.12] text-white focus:border-amber-400"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-300 mb-1">Số Zalo tư vấn</label>
              <input
                type="text"
                value={config.zaloPhone}
                onChange={(e) => handleChange('zaloPhone', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.12] text-white focus:border-amber-400"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-300 mb-1">Email liên hệ</label>
              <input
                type="email"
                value={config.email}
                onChange={(e) => handleChange('email', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.12] text-white focus:border-amber-400"
              />
            </div>
          </div>
        </div>

        {/* Nhóm 3: Giá Vé & Giờ Xuất Bến Chuẩn */}
        <div className="p-6 rounded-3xl bg-[#111726] border border-white/[0.08] space-y-4">
          <h4 className="text-sm font-black text-white flex items-center gap-2 pb-3 border-b border-white/[0.08]">
            <Clock className="w-4 h-4 text-amber-400" />
            <span>3. Giờ Xuất Bến & Giá Vé Niêm Yết Mặc Định</span>
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-bold text-slate-300 mb-1">Giá vé niêm yết (VNĐ) *</label>
              <input
                type="number"
                step={10000}
                required
                value={config.defaultTicketPrice}
                onChange={(e) => handleChange('defaultTicketPrice', Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.12] text-white focus:border-amber-400 font-black text-amber-400"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-300 mb-1">Giờ xuất bến Gia Lai (Sáng)</label>
              <input
                type="text"
                value={config.morningDepartureTime}
                onChange={(e) => handleChange('morningDepartureTime', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.12] text-white focus:border-amber-400 font-bold"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-300 mb-1">Giờ xuất bến Bình Định (Chiều về)</label>
              <input
                type="text"
                value={config.returnDepartureTime}
                onChange={(e) => handleChange('returnDepartureTime', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.12] text-white focus:border-amber-400 font-bold"
              />
            </div>
          </div>
        </div>

        {/* Nhóm 4: Bến Bãi 2 Đầu Tuyến */}
        <div className="p-6 rounded-3xl bg-[#111726] border border-white/[0.08] space-y-4">
          <h4 className="text-sm font-black text-white flex items-center gap-2 pb-3 border-b border-white/[0.08]">
            <MapPin className="w-4 h-4 text-amber-400" />
            <span>4. Địa Chỉ Bến Bãi 2 Đầu Tuyến Gia Lai & Bình Định</span>
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="space-y-2">
              <label className="block font-bold text-slate-300">Tên Bến Gia Lai</label>
              <input
                type="text"
                value={config.stationGiaLaiName}
                onChange={(e) => handleChange('stationGiaLaiName', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.12] text-white focus:border-amber-400 font-semibold"
              />
              <label className="block font-bold text-slate-300 pt-1">Địa chỉ chi tiết bến Gia Lai</label>
              <input
                type="text"
                value={config.stationGiaLaiAddress}
                onChange={(e) => handleChange('stationGiaLaiAddress', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.12] text-white focus:border-amber-400"
              />
            </div>

            <div className="space-y-2">
              <label className="block font-bold text-slate-300">Tên Bến Bình Định</label>
              <input
                type="text"
                value={config.stationBinhDinhName}
                onChange={(e) => handleChange('stationBinhDinhName', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.12] text-white focus:border-amber-400 font-semibold"
              />
              <label className="block font-bold text-slate-300 pt-1">Địa chỉ chi tiết bến Bình Định</label>
              <input
                type="text"
                value={config.stationBinhDinhAddress}
                onChange={(e) => handleChange('stationBinhDinhAddress', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.12] text-white focus:border-amber-400"
              />
            </div>
          </div>
        </div>

        {/* Nhóm 5: Thông Báo Đầu Trang */}
        <div className="p-6 rounded-3xl bg-[#111726] border border-white/[0.08] space-y-4">
          <h4 className="text-sm font-black text-white flex items-center gap-2 pb-3 border-b border-white/[0.08]">
            <Bell className="w-4 h-4 text-amber-400" />
            <span>5. Thông Báo Thanh Tiêu Đề Đầu Trang (Top Banner Notice)</span>
          </h4>

          <div className="text-xs">
            <textarea
              rows={2}
              value={config.bannerNotice}
              onChange={(e) => handleChange('bannerNotice', e.target.value)}
              placeholder="Nhập thông báo hiển thị trên thanh banner đầu trang..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.12] text-white focus:border-amber-400"
            />
          </div>
        </div>

        {/* Nhóm 6: Cấu Hình Báo Tin Nhắn Đặt Vé Về Telegram & Zalo (Tự Động & Miễn Phí) */}
        <div className="p-6 rounded-3xl bg-gradient-to-br from-[#111726] to-[#0c1322] border border-sky-500/20 space-y-5 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/[0.08]">
            <h4 className="text-sm font-black text-white flex items-center gap-2">
              <Send className="w-4 h-4 text-sky-400" />
              <span>6. Cấu Hình Báo Đặt Vé Về Telegram & Zalo Chủ Xe</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                Rung Chuông Tức Thì
              </span>
            </h4>

            {/* Nút gửi tin nhắn test */}
            <button
              type="button"
              onClick={handleTestTelegram}
              disabled={isTestingTelegram || !config.telegramBotToken || !config.telegramChatId}
              className="px-3.5 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-40 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer self-start sm:self-auto shadow-md shadow-sky-600/20"
            >
              {isTestingTelegram ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Đang thử...</span>
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  <span>Bắn Tin Nhắn Thử Telegram</span>
                </>
              )}
            </button>
          </div>

          {testTeleStatus && (
            <div
              className={`p-3 rounded-xl text-xs flex items-center gap-2 border ${
                testTeleStatus.type === 'success'
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                  : 'bg-red-500/10 border-red-500/30 text-red-400'
              }`}
            >
              {testTeleStatus.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{testTeleStatus.message}</span>
            </div>
          )}

          {/* Toggle Bật/Tắt */}
          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-[#090d16] border border-white/[0.08]">
            <div>
              <span className="text-xs font-bold text-white block">Tự động bắn thông báo vé về Telegram</span>
              <span className="text-[11px] text-slate-400 block">
                Mỗi khi có khách bấm Đặt Vé trên web, điện thoại chủ xe sẽ nhận ngay tin nhắn chi tiết
              </span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={config.enableTelegramNotify ?? true}
                onChange={(e) => handleChange('enableTelegramNotify', e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-400"></div>
            </label>
          </div>

          {/* Inputs Token & ChatID */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-bold text-slate-300 mb-1">
                Telegram Bot Token (từ @BotFather)
              </label>
              <input
                type="text"
                value={config.telegramBotToken || ''}
                onChange={(e) => handleChange('telegramBotToken', e.target.value)}
                placeholder="Ví dụ: 1234567890:ABCdefGhIJKlmNoPQRsTUVwxyZ..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.12] text-white focus:border-amber-400 font-mono text-xs"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-300 mb-1">
                Telegram Chat ID (ID của bạn hoặc nhóm nhà xe)
              </label>
              <input
                type="text"
                value={config.telegramChatId || ''}
                onChange={(e) => handleChange('telegramChatId', e.target.value)}
                placeholder="Ví dụ: 987654321 hoặc -100123456789"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.12] text-white focus:border-amber-400 font-mono text-xs"
              />
            </div>
          </div>

          {/* Hướng dẫn nhanh 3 bước */}
          <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06] text-xs text-slate-300 space-y-2">
            <div className="font-bold text-amber-400 flex items-center gap-1.5">
              <span>💡 Hướng dẫn 3 bước kết nối Telegram nhận vé (Chỉ mất 1 phút):</span>
            </div>
            <ol className="list-decimal list-inside space-y-1 text-[11px] text-slate-400">
              <li>Mở Telegram, tìm kiếm <strong>@BotFather</strong> ➔ gõ <code>/newbot</code> để tạo Bot và sao chép <strong>Bot Token</strong> dán vào ô trên.</li>
              <li>Tìm kiếm <strong>@userinfobot</strong> trên Telegram ➔ bấm <strong>/start</strong> để lấy <strong>Id</strong> của bạn và dán vào ô <strong>Chat ID</strong>.</li>
              <li>Mở Bot của bạn vừa tạo trên Telegram ➔ bấm <strong>Start</strong> để cho phép Bot gửi tin nhắn, sau đó bấm nút <strong>"Bắn Tin Nhắn Thử Telegram"</strong> ở trên.</li>
            </ol>
          </div>

          {/* Kênh Zalo */}
          <div className="p-3.5 rounded-2xl bg-blue-950/20 border border-blue-500/20 text-xs flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-blue-400" />
              <span className="text-slate-200">
                Kênh Zalo tiếp nhận: Số <strong>{config.zaloPhone || config.hotline1}</strong> (Hành khách bấm 1 nút sẽ mở Zalo gửi toàn bộ thông tin vé).
              </span>
            </div>
            <span className="text-[10px] font-bold text-emerald-400 px-2 py-0.5 rounded bg-emerald-500/10">
              Sẵn sàng
            </span>
          </div>
        </div>

        {/* Nút Lưu Cài Đặt */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="submit"
            disabled={isSaving}
            className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-500 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-black text-sm shadow-xl shadow-amber-500/25 transition-all flex items-center gap-2 cursor-pointer transform hover:-translate-y-0.5"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? 'Đang Lưu...' : 'Lưu Toàn Bộ Cài Đặt Nhà Xe'}</span>
          </button>
        </div>

      </form>
    </div>
  );
};
