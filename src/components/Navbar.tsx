import React, { useState, useEffect } from 'react';
import { Phone, Bus, Menu, X, Lock, Sparkles, Clock, ArrowRight, ShieldCheck, MapPin } from 'lucide-react';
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
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { label: 'Trang chủ', href: '#home' },
    { label: 'Lộ trình QL19', href: '#schedule' },
    { label: 'Gửi hàng', href: '#cargo' },
    { label: 'Dàn xe VIP', href: '#features' },
    { label: 'Bến bãi', href: '#maps' },
    { label: 'Thư viện', href: '#gallery' },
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
      <div className="bg-[#050811] text-slate-400 text-[11px] py-1.5 px-4 border-b border-white/[0.06] hidden md:block">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-5">
            <span className="flex items-center gap-1.5 text-amber-400 font-semibold tracking-wide">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Xe Hạng Thương Gia JAC Sunray</span>
            </span>
            <span className="text-slate-700">|</span>
            <span className="flex items-center gap-1.5 text-slate-300">
              <span className="text-slate-500">Biển kiểm soát:</span>
              <strong className="text-amber-300 font-mono tracking-wider bg-white/[0.05] px-1.5 py-0.5 rounded border border-white/[0.08]">
                {config.licensePlate}
              </strong>
            </span>
            <span className="text-slate-700">|</span>
            <span className="flex items-center gap-1.5 text-slate-300">
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              <span>Xuất bến: <strong className="text-white">{config.morningDepartureTime} Gia Lai</strong> • <strong className="text-white">{config.returnDepartureTime} Bình Định</strong></span>
            </span>
          </div>

          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1 text-emerald-400 font-medium">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Đón trả tận nhà • Đúng giờ</span>
            </span>
            <span className="text-slate-700">|</span>
            <a
              href={`tel:${config.hotline1.replace(/[^0-9]/g, '')}`}
              className="text-amber-400 hover:text-amber-300 font-bold flex items-center gap-1.5 transition-colors"
              title="Gọi đường dây nóng"
            >
              <Phone className="w-3 h-3" />
              <span>{config.hotline1}</span>
            </a>
            <span className="text-slate-700">|</span>
            <button
              id="nav-admin-link-desktop"
              onClick={onNavigateToAdmin}
              className="text-slate-400 hover:text-amber-400 flex items-center gap-1 transition-colors text-[11px] cursor-pointer"
              title="Khu vực quản trị nhà xe"
            >
              <Lock className="w-3 h-3 text-amber-400" />
              <span>Admin</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Navbar: Đẳng cấp Obsidian Dark & Warm Gold */}
      <nav
        className={`transition-all duration-300 border-b border-white/[0.08] ${
          isScrolled
            ? 'bg-[#070c18]/95 backdrop-blur-2xl py-2.5 shadow-2xl shadow-black/80'
            : 'bg-[#080d1a]/90 backdrop-blur-xl py-3 shadow-lg shadow-black/40'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-3">
            
            {/* Logo Thương Hiệu Hồng Mạnh Đẳng Cấp */}
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('#home');
              }}
              className="flex items-center gap-3 group focus:outline-none shrink-0"
              id="brand-logo"
            >
              {/* Huy hiệu Logo thương hiệu Hồng Mạnh */}
              <div className="relative">
                {config.showLogo !== false && config.logoUrl ? (
                  <img
                    src={config.logoUrl}
                    alt={`Logo Nhà Xe ${config.brandName}`}
                    className="w-10 h-10 sm:w-11 sm:h-11 rounded-full object-cover shadow-lg shadow-amber-500/25 group-hover:scale-105 transition-all duration-300 border border-amber-400/50 bg-[#090d16]"
                    onError={(e) => {
                      e.currentTarget.src = '/images/logo-hong-manh.png';
                    }}
                  />
                ) : (
                  <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-br from-amber-400 via-amber-500 to-orange-500 flex items-center justify-center text-slate-950 font-black shadow-lg shadow-amber-500/25 group-hover:scale-105 transition-all duration-300">
                    <Bus className="w-5 h-5 stroke-[2.5]" />
                  </div>
                )}
                <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-[#080d1a] shadow-sm animate-pulse" />
              </div>

              {/* Tên thương hiệu & Phụ đề cân đối */}
              <div className="flex flex-col">
                <div className="flex items-center gap-2">
                  <span className="text-base sm:text-lg font-black tracking-wider text-white uppercase leading-none group-hover:text-amber-300 transition-colors font-display">
                    {config.brandName}
                  </span>
                  <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-amber-400/15 text-amber-300 border border-amber-400/30 uppercase tracking-wider font-mono">
                    VIP {config.licensePlate.split('-')[0] || '81H'}
                  </span>
                </div>
                <div className="text-[10px] font-semibold text-slate-400 tracking-wider uppercase mt-1 flex items-center gap-1.5">
                  <span className="text-amber-400/90">LIMOUSINE</span>
                  <span className="text-slate-600">•</span>
                  <span>GIA LAI ⇄ BÌNH ĐỊNH</span>
                </div>
              </div>
            </a>

            {/* Desktop Nav Items: Giữ nguyên 1 dòng (whitespace-nowrap), Không bao giờ bị gãy dòng */}
            <div className="hidden lg:flex items-center gap-0.5 xl:gap-1 bg-[#0e1526]/85 border border-white/[0.08] p-1 rounded-full backdrop-blur-xl shadow-inner shrink-0">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item.href);
                  }}
                  className="whitespace-nowrap px-2.5 xl:px-3.5 py-1.5 rounded-full text-[11px] xl:text-xs font-semibold text-slate-300 hover:text-amber-300 hover:bg-white/[0.08] transition-all duration-200 cursor-pointer"
                >
                  {item.label}
                </a>
              ))}
            </div>

            {/* Desktop Action Buttons: Cân đối, chuẩn tỉ lệ */}
            <div className="hidden sm:flex items-center gap-2 xl:gap-2.5 shrink-0">
              {/* Nút Hotline Tinh Tế */}
              <a
                href={`tel:${config.hotline1.replace(/[^0-9]/g, '')}`}
                id="btn-call-hotline"
                className="inline-flex items-center gap-2 h-10 px-3 xl:px-3.5 rounded-full bg-[#0e1526]/90 hover:bg-[#141e33] border border-white/[0.1] hover:border-amber-400/40 text-slate-200 transition-all text-xs font-bold shadow-sm group whitespace-nowrap"
                title={`Gọi hotline ${config.hotline1}`}
              >
                <div className="w-6 h-6 rounded-full bg-amber-400/15 text-amber-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Phone className="w-3.5 h-3.5" />
                </div>
                <span className="tracking-wide font-extrabold text-amber-300/95 font-mono">{config.hotline1}</span>
              </a>

              {/* Nút Đặt Ghế VIP Chuẩn Thương Gia */}
              <button
                id="btn-nav-booking"
                onClick={onOpenBooking}
                className="inline-flex items-center justify-center gap-2 h-10 px-4 xl:px-5 rounded-full bg-gradient-to-r from-amber-300 via-amber-400 to-amber-500 hover:from-amber-200 hover:to-amber-400 text-slate-950 font-black text-xs sm:text-sm tracking-wide shadow-lg shadow-amber-500/25 hover:shadow-amber-500/40 transition-all duration-200 whitespace-nowrap border border-amber-300/40 cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0"
              >
                <Sparkles className="w-3.5 h-3.5 fill-slate-950" />
                <span>Đặt Ghế VIP</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Mobile Menu Button */}
            <div className="flex items-center gap-2 lg:hidden">
              <button
                id="btn-nav-booking-mobile-quick"
                onClick={onOpenBooking}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-full font-black text-xs text-slate-950 bg-gradient-to-r from-amber-300 to-amber-400 hover:from-amber-200 hover:to-amber-300 shadow-md shadow-amber-500/20 cursor-pointer"
              >
                <Sparkles className="w-3 h-3 fill-slate-950" />
                <span>Đặt Vé</span>
              </button>

              <button
                id="btn-mobile-menu-toggle"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/[0.08] focus:outline-none cursor-pointer border border-white/[0.06]"
                aria-label="Toggle Menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>

          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#0c1220]/95 backdrop-blur-2xl border-t border-white/[0.08] px-4 pt-3 pb-6 space-y-3 shadow-2xl animate-in slide-in-from-top-2 duration-200">
            <div className="grid grid-cols-2 gap-2">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item.href);
                  }}
                  className="px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-200 hover:bg-white/[0.08] hover:text-amber-400 transition-colors bg-white/[0.02] border border-white/[0.05]"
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
                className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-gradient-to-r from-amber-300 via-amber-400 to-amber-500 text-slate-950 font-black text-xs shadow-lg shadow-amber-500/25 cursor-pointer"
              >
                <Bus className="w-4 h-4" />
                <span>Đặt Ghế VIP (Giữ Chỗ Trực Tuyến)</span>
              </button>

              <a
                href={`tel:${config.hotline1.replace(/[^0-9]/g, '')}`}
                className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-white/[0.04] text-amber-400 font-bold text-xs border border-amber-400/20"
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
                className="flex items-center justify-center gap-2 w-full py-2 rounded-xl bg-white/[0.03] text-slate-400 hover:text-white font-medium text-xs border border-white/[0.05] cursor-pointer"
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
