import React, { useState, useEffect, useRef } from 'react';
import { Phone, MessageCircle, ArrowUp, Bus, Send, X, Headphones } from 'lucide-react';
import { configService } from '../services/configService';

interface FloatingActionsProps {
  onOpenBooking: () => void;
}

export const FloatingActions: React.FC<FloatingActionsProps> = ({ onOpenBooking }) => {
  const [config, setConfig] = useState(configService.getConfig());
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const unsub = configService.subscribe((updated) => setConfig(updated));
    return () => unsub();
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Đóng menu khi người dùng click/chạm ra ngoài màn hình trên điện thoại
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMobileMenuOpen(false);
      }
    };
    if (isMobileMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [isMobileMenuOpen]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const telegramUrl = config.telegramUsername
    ? `https://t.me/${config.telegramUsername.replace(/^@/, '')}`
    : 'https://t.me/nhaxehongmanh';

  const zaloUrl = `https://zalo.me/${(config.zaloPhone || config.hotline1).replace(/[^0-9]/g, '')}`;
  const phoneTel = `tel:${config.hotline1.replace(/[^0-9]/g, '')}`;

  return (
    <aside
      ref={menuRef}
      aria-label="Hỗ trợ và liên hệ nhanh"
      className="fixed bottom-5 right-4 sm:right-6 z-40 flex flex-col items-end gap-2.5"
    >
      {/* Nút Cuộn Lên Đầu Trang (khi người dùng cuộn sâu) */}
      {showScrollTop && (
        <button
          type="button"
          onClick={scrollToTop}
          className="w-9 h-9 rounded-full bg-white/[0.08] hover:bg-white/[0.18] text-slate-300 hover:text-white backdrop-blur-lg border border-white/[0.12] flex items-center justify-center transition-all duration-300 shadow-lg cursor-pointer transform hover:-translate-y-1 mb-1"
          aria-label="Cuộn lên đầu trang"
          title="Lên đầu trang"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      )}

      {/* ================= GIAO DIỆN MÁY TÍNH (DESKTOP: sm trở lên) ================= */}
      <div className="hidden sm:flex flex-col items-end gap-2.5">
        {/* Nút Chat Telegram */}
        <a
          href={telegramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#229ED9]/90 hover:bg-[#229ED9] text-white font-bold text-xs shadow-lg shadow-[#229ED9]/30 hover:shadow-[#229ED9]/50 transition-all duration-300 transform hover:-translate-x-1 group cursor-pointer backdrop-blur-md border border-[#229ED9]/40"
          title={`Chat Telegram với nhà xe ${config.brandName}`}
        >
          <Send className="w-3.5 h-3.5 text-white" />
          <span className="font-semibold">Telegram</span>
          <span className="text-[10px] font-black bg-white/20 px-1.5 py-0.5 rounded">Tele</span>
        </a>

        {/* Nút Chat Zalo */}
        <a
          href={zaloUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 px-3.5 py-2.5 rounded-full bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-xl shadow-blue-600/30 hover:shadow-blue-600/50 transition-all duration-300 transform hover:-translate-x-1 group cursor-pointer border border-blue-400/30"
          title={`Chat Zalo với nhà xe ${config.brandName}`}
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
          </span>
          <span className="font-semibold">Chat Zalo</span>
          <span className="text-[10px] font-black bg-white/20 px-1.5 py-0.5 rounded">Zalo</span>
        </a>

        {/* Nút Gọi Hotline Trực Tiếp */}
        <a
          href={phoneTel}
          className="flex items-center gap-2.5 px-4 py-3 rounded-full bg-gradient-to-r from-amber-300 via-amber-400 to-amber-500 hover:from-amber-200 hover:to-amber-400 text-slate-950 font-black text-sm shadow-2xl shadow-amber-500/40 hover:shadow-amber-500/60 transition-all duration-300 transform hover:-translate-x-1.5 group cursor-pointer border border-amber-300/50"
          title={`Gọi hotline ${config.hotline1}`}
        >
          <div className="w-6 h-6 rounded-full bg-slate-950 text-amber-400 flex items-center justify-center group-hover:rotate-12 transition-transform shadow-inner">
            <Phone className="w-3.5 h-3.5 animate-pulse" />
          </div>
          <span className="tracking-wide">{config.hotline1}</span>
        </a>

        {/* Nút Đặt Ghế Nhanh */}
        <button
          onClick={onOpenBooking}
          className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#0d1322]/90 hover:bg-[#131c33] border border-amber-400/40 text-amber-400 hover:text-amber-300 font-bold text-xs shadow-xl backdrop-blur-xl transition-all duration-200 cursor-pointer hover:border-amber-400"
          title="Mở bảng đặt chỗ trực tuyến"
        >
          <Bus className="w-3.5 h-3.5" />
          <span>Đặt ghế VIP</span>
        </button>
      </div>

      {/* ================= GIAO DIỆN ĐIỆN THOẠI (SMARTPHONE: sm:hidden) ================= */}
      <div className="sm:hidden flex flex-col items-end">
        {/* Menu danh sách nút liên hệ mở rộng khi chạm vào nút Liên Hệ */}
        {isMobileMenuOpen && (
          <div className="flex flex-col items-end gap-2.5 mb-3 animate-in slide-in-from-bottom-3 fade-in duration-200">
            {/* Nút Đặt ghế VIP */}
            <button
              type="button"
              onClick={() => {
                setIsMobileMenuOpen(false);
                onOpenBooking();
              }}
              className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#0f172a] border border-amber-400/60 text-amber-300 font-bold text-xs shadow-2xl backdrop-blur-xl transition-all active:scale-95"
            >
              <Bus className="w-4 h-4 text-amber-400" />
              <span>Đặt ghế VIP trực tuyến</span>
            </button>

            {/* Nút Telegram */}
            <a
              href={telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#229ED9] text-white font-bold text-xs shadow-xl shadow-[#229ED9]/40 transition-all active:scale-95 border border-white/20"
            >
              <Send className="w-4 h-4" />
              <span>Chat Telegram</span>
            </a>

            {/* Nút Zalo */}
            <a
              href={zaloUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-blue-600 text-white font-bold text-xs shadow-xl shadow-blue-600/40 transition-all active:scale-95 border border-blue-400/30"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
              </span>
              <MessageCircle className="w-4 h-4" />
              <span>Chat Zalo</span>
            </a>

            {/* Nút Gọi Hotline */}
            <a
              href={phoneTel}
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 font-black text-xs shadow-2xl shadow-amber-500/50 transition-all active:scale-95 border border-amber-300"
            >
              <div className="w-5 h-5 rounded-full bg-slate-950 text-amber-400 flex items-center justify-center">
                <Phone className="w-3 h-3 animate-pulse" />
              </div>
              <span className="tracking-wide">Gọi {config.hotline1}</span>
            </a>
          </div>
        )}

        {/* Nút Tròn Thu Nhỏ Gọn Gàng Cho Điện Thoại (FAB Toggle) */}
        <button
          type="button"
          onClick={() => setIsMobileMenuOpen((prev) => !prev)}
          aria-label={isMobileMenuOpen ? 'Đóng menu liên hệ' : 'Mở menu liên hệ nhà xe'}
          className={`relative flex items-center justify-center transition-all duration-300 shadow-2xl active:scale-90 ${
            isMobileMenuOpen
              ? 'w-11 h-11 rounded-full bg-slate-800 text-slate-200 border border-slate-600 shadow-black/50'
              : 'h-10 px-3.5 rounded-full bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 text-slate-950 font-black text-xs shadow-lg shadow-amber-500/40 border border-amber-300'
          }`}
        >
          {isMobileMenuOpen ? (
            <X className="w-5 h-5 text-white" />
          ) : (
            <div className="flex items-center gap-1.5">
              <span className="relative flex h-2 w-2 mr-0.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-300 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
              </span>
              <Headphones className="w-4 h-4 animate-bounce" />
              <span className="font-extrabold tracking-tight">Liên hệ</span>
            </div>
          )}
        </button>
      </div>
    </aside>
  );
};


