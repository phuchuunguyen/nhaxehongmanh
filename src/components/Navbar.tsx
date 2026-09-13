import React, { useState, useEffect } from 'react';
import { Phone, Bus, Menu, X, Lock, Sparkles, Clock, ArrowRight, ShieldCheck } from 'lucide-react';
import { configService } from '../services/configService';

interface NavbarProps {
  onOpenBooking: () => void;
  onNavigateToAdmin: () => void;
  isAdminView?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenBooking,
  onNavigateToAdmin,
  isAdminView = false,
}) => {
  const [config, setConfig] = useState(configService.getConfig());
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const unsub = configService.subscribe((updated) => setConfig(updated));
    return () => unsub();
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { label: 'Trang chủ', href: '#home' },
    { label: 'Lộ trình QL19', href: '#schedule' },
    { label: 'Gửi hàng hỏa tốc', href: '#cargo' },
    { label: 'Dàn xe VIP', href: '#features' },
    { label: 'Bản đồ bến bãi', href: '#maps' },
    { label: 'Thư viện ảnh', href: '#gallery' },
    { label: 'Liên hệ', href: '#contact' },
  ];

  const handleNavClick = (href: string) => {
    setMobileMenuOpen(false);
    if (isAdminView) {
      window.location.hash = href;
      return;
    }
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 transition-all duration-300">
      {/* Top Banner Thông Tin Sang Trọng */}
      <div className="bg-[#070b12] text-slate-400 text-xs py-2 px-4 border-b border-white/[0.06] hidden md:block">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-6">
            <span className="flex items-center gap-1.5 text-amber-400 font-medium">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>{config.vehicleModel} • Biển số: <strong className="text-white font-bold">{config.licensePlate}</strong></span>
            </span>
            <span className="text-slate-600">•</span>
            <span className="flex items-center gap-1.5 text-slate-300">
              <Clock className="w-3.5 h-3.5 text-amber-500" />
              <span>Xuất bến hàng ngày: <strong className="text-white">{config.morningDepartureTime} Gia Lai</strong> • <strong className="text-white">{config.returnDepartureTime} Bình Định</strong></span>
            </span>
          </div>

          <div className="flex items-center gap-5">
            <span className="flex items-center gap-1.5 text-emerald-400 text-[11px] font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" /> Cam kết đúng giờ 100%
            </span>
            <span className="text-slate-700">|</span>
            <a
              href={`tel:${config.hotline1.replace(/[^0-9]/g, '')}`}
              className="text-amber-400 hover:text-amber-300 font-bold flex items-center gap-1.5 transition-colors"
            >
              <Phone className="w-3.5 h-3.5" /> {config.hotline1} {config.hotline2 && `• ${config.hotline2}`}
            </a>
            <span className="text-slate-700">|</span>
            <button
              id="nav-admin-link-desktop"
              onClick={onNavigateToAdmin}
              className="text-slate-400 hover:text-amber-400 flex items-center gap-1 transition-colors text-xs cursor-pointer"
              title="Khu vực quản trị"
            >
              <Lock className="w-3 h-3 text-amber-400" />
              <span>Admin</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Navbar: Đẳng cấp Obsidian Dark & Warm Gold */}
      <nav
        className={`transition-all duration-300 ${
          isScrolled
            ? 'bg-[#0b0f19]/95 backdrop-blur-xl py-3 border-b border-white/[0.08] shadow-2xl shadow-black/50'
            : 'bg-[#0b0f19]/80 backdrop-blur-md py-4 border-b border-white/[0.05]'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            {/* Logo Hồng Mạnh Đẳng Cấp */}
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('#home');
              }}
              className="flex items-center gap-3 group focus:outline-none"
              id="brand-logo"
            >
              <div className="relative">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 via-amber-500 to-amber-600 flex items-center justify-center text-slate-950 font-black shadow-lg shadow-amber-500/20 group-hover:scale-105 transition-transform">
                  <Bus className="w-5 h-5 stroke-[2.5]" />
                </div>
                <div className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#0b0f19]" />
              </div>

              <div className="flex flex-col">
                <div className="flex items-center gap-2">
                  <span className="text-lg sm:text-xl font-black tracking-tight text-white flex items-center gap-1.5 leading-none">
                    {config.brandName}
                  </span>
                  <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-400 border border-amber-500/30 uppercase tracking-wider">
                    VIP {config.licensePlate.split('-')[0] || '81H'}
                  </span>
                </div>
                <span className="text-[11px] font-medium text-slate-400 tracking-wide mt-0.5">
                  {config.subTitle}
                </span>
              </div>
            </a>

            {/* Desktop Nav Items */}
            <div className="hidden lg:flex items-center space-x-1 bg-white/[0.03] border border-white/[0.06] px-3 py-1.5 rounded-full backdrop-blur-sm">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item.href);
                  }}
                  className="px-3.5 py-1.5 rounded-full text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/[0.08] transition-all"
                >
                  {item.label}
                </a>
              ))}
            </div>

            {/* Desktop Actions */}
            <div className="hidden sm:flex items-center space-x-3">
              <a
                href={`tel:${config.hotline1.replace(/[^0-9]/g, '')}`}
                id="btn-call-hotline"
                className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-300 bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] transition-all"
              >
                <Phone className="w-3.5 h-3.5 text-amber-400" />
                <span>{config.hotline1}</span>
              </a>

              <button
                id="btn-nav-booking"
                onClick={onOpenBooking}
                className="px-4 py-2 rounded-xl font-extrabold text-xs sm:text-sm text-slate-950 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 shadow-md shadow-amber-500/20 hover:shadow-amber-500/30 transition-all flex items-center gap-1.5 cursor-pointer transform hover:-translate-y-0.5"
              >
                <span>Đặt Ghế VIP</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Mobile Menu Button */}
            <div className="flex items-center gap-2 lg:hidden">
              <button
                id="btn-nav-booking-mobile-quick"
                onClick={onOpenBooking}
                className="px-3 py-1.5 rounded-lg font-bold text-xs text-slate-950 bg-amber-400 hover:bg-amber-300 flex items-center gap-1 shadow-sm"
              >
                <Phone className="w-3 h-3" />
                <span>Đặt vé</span>
              </button>

              <button
                id="btn-mobile-menu-toggle"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/[0.08] focus:outline-none"
                aria-label="Toggle Menu"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#0e1422] border-b border-white/[0.08] px-4 pt-4 pb-6 space-y-3 mt-2 shadow-2xl animate-in slide-in-from-top-2 duration-200">
            <div className="grid grid-cols-2 gap-2">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item.href);
                  }}
                  className="px-3 py-2 rounded-lg text-sm font-medium text-slate-300 hover:bg-white/[0.06] hover:text-amber-400 transition-colors"
                >
                  {item.label}
                </a>
              ))}
            </div>

            <div className="pt-3 border-t border-white/[0.08] space-y-2">
              <button
                id="btn-nav-booking-mobile-dropdown"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenBooking();
                }}
                className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 font-black text-xs shadow-lg shadow-amber-500/20 cursor-pointer"
              >
                <Bus className="w-4 h-4" />
                <span>Đặt Ghế VIP Nhanh (Giữ Chỗ)</span>
              </button>

              <a
                href={`tel:${config.hotline1.replace(/[^0-9]/g, '')}`}
                className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-amber-500/15 text-amber-400 font-bold text-xs border border-amber-500/30"
              >
                <Phone className="w-4 h-4 text-amber-400" />
                <span>Hotline: {config.hotline1} {config.hotline2 && `• ${config.hotline2}`}</span>
              </a>

              <button
                id="btn-nav-admin-mobile"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onNavigateToAdmin();
                }}
                className="flex items-center justify-center gap-2 w-full py-2 rounded-xl bg-white/[0.04] text-slate-400 hover:text-white font-medium text-xs border border-white/[0.06]"
              >
                <Lock className="w-3.5 h-3.5 text-amber-400" />
                <span>Bảng điều khiển Quản trị (Admin)</span>
              </button>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
};
