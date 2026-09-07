import React, { useState, useEffect } from 'react';
import { Phone, MessageCircle, ArrowUp, Bus } from 'lucide-react';
import { configService } from '../services/configService';

interface FloatingActionsProps {
  onOpenBooking: () => void;
}

export const FloatingActions: React.FC<FloatingActionsProps> = ({ onOpenBooking }) => {
  const [config, setConfig] = useState(configService.getConfig());

  useEffect(() => {
    const unsub = configService.subscribe((updated) => setConfig(updated));
    return () => unsub();
  }, []);

  return (
    <aside aria-label="Hỗ trợ và đặt vé nhanh" className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-2.5">
      {/* Nút Chat Zalo */}
      <a
        href={`https://zalo.me/${config.zaloPhone.replace(/[^0-9]/g, '')}`}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-2 px-3.5 py-2.5 rounded-full bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-xl shadow-blue-600/30 hover:shadow-blue-600/50 transition-all transform hover:-translate-x-1 group cursor-pointer"
        title={`Chat Zalo với nhà xe ${config.brandName}`}
      >
        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
        <span className="hidden sm:inline font-semibold">Chat Zalo</span>
        <span className="text-[11px] font-black bg-white/20 px-1.5 py-0.5 rounded">Zalo</span>
      </a>

      {/* Nút Gọi Hotline Trực Tiếp */}
      <a
        href={`tel:${config.hotline1.replace(/[^0-9]/g, '')}`}
        className="flex items-center gap-2.5 px-4 py-3 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-black text-xs sm:text-sm shadow-xl shadow-amber-500/30 hover:shadow-amber-500/50 transition-all transform hover:-translate-x-1 group cursor-pointer"
        title={`Gọi hotline ${config.hotline1}`}
      >
        <div className="w-6 h-6 rounded-full bg-slate-950 text-amber-400 flex items-center justify-center animate-bounce">
          <Phone className="w-3.5 h-3.5" />
        </div>
        <span>{config.hotline1}</span>
      </a>

      {/* Nút Đặt Ghế Nhanh */}
      <button
        onClick={onOpenBooking}
        className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#111726]/90 hover:bg-[#151e33] border border-amber-500/40 text-amber-400 font-bold text-xs shadow-lg backdrop-blur-md transition-all cursor-pointer"
        title="Mở bảng đặt chỗ trực tuyến"
      >
        <Bus className="w-3.5 h-3.5" />
        <span>Đặt ghế VIP</span>
      </button>
    </aside>
  );
};

