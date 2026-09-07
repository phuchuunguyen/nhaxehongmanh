import React, { useState, useEffect } from 'react';
import { Phone, Shield, Bus, Menu, X, Lock, Sparkles, MapPin, Clock } from 'lucide-react';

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
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { label: 'Trang chủ', href: '#home' },
    { label: 'Lịch trình', href: '#schedule' },
    { label: 'Giới thiệu', href: '#about' },
    { label: 'Tiện ích VIP', href: '#features' },
    { label: 'Hình ảnh xe', href: '#gallery' },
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
      {/* Top Banner Thông Tin & Hotline khẩn cấp */}
      <div className="bg-slate-950/90 text-slate-300 text-xs py-2 px-4 border-b border-slate-800 backdrop-blur-md hidden sm:block">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center space-x-6">
            <span className="flex items-center gap-1.5 text-amber-400 font-medium">
              <Sparkles className="w-3.5 h-3.5" /> Tuyến xe Limousine VIP Cung Điện Di Động Hà Nội - Nam Định - Miền Trung
            </span>
            <span className="flex items-center gap-1.5 text-slate-300">
              <Clock className="w-3.5 h-3.5 text-slate-400" /> Phục vụ 24/7 - Đúng giờ 100%
            </span>
            <span className="flex items-center gap-1.5 text-slate-300">
              <MapPin className="w-3.5 h-3.5 text-slate-400" /> Bến xe Mỹ Đình • Giáp Bát • Nước Ngầm
            </span>
          </div>

          <div className="flex items-center space-x-4">
            <a
              href="tel:0988123456"
              className="text-amber-400 hover:text-amber-300 font-semibold flex items-center gap-1 transition-colors"
            >
              <Phone className="w-3.5 h-3.5" /> Hotline: 0988.123.456
            </a>
            <span className="text-slate-600">|</span>
            <button
              id="nav-admin-link-desktop"
              onClick={onNavigateToAdmin}
              className="text-slate-400 hover:text-white flex items-center gap-1 transition-colors text-xs cursor-pointer"
              title="Khu vực quản trị"
            >
              <Lock className="w-3 h-3 text-amber-400" />
              <span>Quản trị {isAdminView ? '(Đang mở)' : ''}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <nav
        className={`transition-all duration-300 ${
          isScrolled
            ? 'bg-slate-900/95 backdrop-blur-md shadow-xl py-3 border-b border-slate-800/80'
            : 'bg-gradient-to-b from-slate-950/90 to-slate-900/80 backdrop-blur-sm py-4 border-b border-slate-800/40'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            {/* Logo Thương hiệu Hồng Mạnh */}
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('#home');
              }}
              className="flex items-center gap-3 group focus:outline-none"
              id="brand-logo"
            >
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-400 via-amber-500 to-orange-600 flex items-center justify-center text-slate-950 shadow-lg shadow-amber-500/20 group-hover:scale-105 transition-transform duration-200">
                <Bus className="w-6 h-6 stroke-[2.5]" />
              </div>
              <div className="flex flex-col">
                <span className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-1.5">
                  HỒNG MẠNH
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30 uppercase tracking-wider">
                    VIP Bus
                  </span>
                </span>
                <span className="text-[11px] font-medium text-slate-300 tracking-wider uppercase">
                  Chuyên Tuyến Cao Cấp & An Toàn
                </span>
              </div>
            </a>

            {/* Desktop Navigation Links */}
            <div className="hidden lg:flex items-center space-x-1">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item.href);
                  }}
                  className="px-3.5 py-2 rounded-lg text-sm font-medium text-slate-200 hover:text-amber-400 hover:bg-slate-800/60 transition-all duration-150"
                >
                  {item.label}
                </a>
              ))}
            </div>

            {/* Call to Action: Nút Gọi Đặt Vé Nổi Bật */}
            <div className="hidden sm:flex items-center space-x-3">
              <a
                href="tel:19006886"
                id="btn-call-hotline"
                className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-slate-800/80 hover:bg-slate-800 border border-slate-700/60 transition-all shadow-sm"
              >
                <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>Tổng đài: 1900 6886</span>
              </a>

              <button
                id="btn-nav-booking"
                onClick={onOpenBooking}
                className="relative group overflow-hidden px-5 py-2.5 rounded-xl font-bold text-sm text-slate-950 bg-gradient-to-r from-amber-400 via-amber-500 to-orange-500 hover:from-amber-300 hover:to-orange-400 shadow-lg shadow-amber-500/25 transition-all duration-200 transform hover:-translate-y-0.5 active:translate-y-0 flex items-center gap-2 cursor-pointer"
              >
                <Phone className="w-4 h-4 text-slate-950 group-hover:rotate-12 transition-transform duration-200" />
                <span>Gọi Đặt Vé Ngay</span>
              </button>
            </div>

            {/* Mobile Menu Button */}
            <div className="flex items-center gap-2 lg:hidden">
              <button
                id="btn-nav-booking-mobile-quick"
                onClick={onOpenBooking}
                className="px-3 py-2 rounded-lg font-bold text-xs text-slate-950 bg-amber-400 hover:bg-amber-300 flex items-center gap-1.5 shadow-md"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Đặt vé</span>
              </button>

              <button
                id="btn-mobile-menu-toggle"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 focus:outline-none"
                aria-label="Toggle Menu"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-slate-900 border-b border-slate-800 px-4 pt-3 pb-6 space-y-3 mt-2 shadow-2xl animate-in slide-in-from-top-2 duration-200">
            <div className="grid grid-cols-2 gap-2">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item.href);
                  }}
                  className="px-3 py-2.5 rounded-lg text-sm font-medium text-slate-200 hover:bg-slate-800 hover:text-amber-400 transition-colors"
                >
                  {item.label}
                </a>
              ))}
            </div>

            <div className="pt-3 border-t border-slate-800 space-y-2">
              <a
                href="tel:19006886"
                className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-slate-800 text-amber-400 font-semibold text-sm border border-slate-700"
              >
                <Phone className="w-4 h-4" />
                <span>Hotline 24/7: 1900 6886 (Nhấn gọi)</span>
              </a>

              <button
                id="btn-nav-admin-mobile"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onNavigateToAdmin();
                }}
                className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-slate-800/60 text-slate-300 hover:text-white font-medium text-xs border border-slate-700/60"
              >
                <Lock className="w-3.5 h-3.5 text-amber-400" />
                <span>Trang Quản Trị Hệ Thống (Admin)</span>
              </button>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
};
