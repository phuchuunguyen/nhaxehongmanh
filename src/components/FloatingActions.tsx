import React, { useState, useEffect } from 'react';
import { Phone, MessageCircle, ArrowUp, Bus, Send } from 'lucide-react';
import { configService } from '../services/configService';

interface FloatingActionsProps {
  onOpenBooking: () => void;
}

export const FloatingActions: React.FC<FloatingActionsProps> = ({ onOpenBooking }) => {
  const [config, setConfig] = useState(configService.getConfig());
  const [showScrollTop, setShowScrollTop] = useState(false);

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

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const telegramUrl = config.telegramUsername
    ? `https://t.me/${config.telegramUsername.replace(/^@/, '')}`
    : 'https://t.me/nhaxehongmanh';

  return (
    <aside aria-label="Hỗ trợ và đặt vé nhanh" className="fixed bottom-5 right-4 sm:right-6 z-40 flex flex-col items-end gap-2.5">
      {/* Nút Cuộn Lên Đầu Trang */}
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

      {/* Nút Chat Telegram */}
      <a
        href={telegramUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#229ED9]/90 hover:bg-[#229ED9] text-white font-bold text-xs shadow-lg shadow-[#229ED9]/30 hover:shadow-[#229ED9]/50 transition-all duration-300 transform hover:-translate-x-1 group cursor-pointer backdrop-blur-md border border-[#229ED9]/40"
        title={`Chat Telegram với nhà xe ${config.brandName}`}
      >
        <Send className="w-3.5 h-3.5 text-white" />
        <span className="hidden sm:inline font-semibold">Telegram</span>
        <span className="text-[10px] font-black bg-white/20 px-1.5 py-0.5 rounded">Tele</span>
      </a>

      {/* Nút Chat Zalo */}
      <a
        href={`https://zalo.me/${(config.zaloPhone || config.hotline1).replace(/[^0-9]/g, '')}`}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-2 px-3.5 py-2.5 rounded-full bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-xl shadow-blue-600/30 hover:shadow-blue-600/50 transition-all duration-300 transform hover:-translate-x-1 group cursor-pointer border border-blue-400/30"
        title={`Chat Zalo với nhà xe ${config.brandName}`}
      >
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
        </span>
        <span className="hidden sm:inline font-semibold">Chat Zalo</span>
        <span className="text-[10px] font-black bg-white/20 px-1.5 py-0.5 rounded">Zalo</span>
      </a>

      {/* Nút Gọi Hotline Trực Tiếp */}
      <a
        href={`tel:${config.hotline1.replace(/[^0-9]/g, '')}`}
        className="flex items-center gap-2.5 px-4 py-3 rounded-full bg-gradient-to-r from-amber-300 via-amber-400 to-amber-500 hover:from-amber-200 hover:to-amber-400 text-slate-950 font-black text-xs sm:text-sm shadow-2xl shadow-amber-500/40 hover:shadow-amber-500/60 transition-all duration-300 transform hover:-translate-x-1.5 group cursor-pointer border border-amber-300/50"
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
    </aside>
  );
};

