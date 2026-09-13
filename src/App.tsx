/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { ScheduleSection } from './components/ScheduleSection';
import { CargoSection } from './components/CargoSection';
import { FeaturesSection } from './components/FeaturesSection';
import { GoogleMapsSection } from './components/GoogleMapsSection';
import { Gallery } from './components/Gallery';
import { TestimonialsSection } from './components/TestimonialsSection';
import { Footer } from './components/Footer';
import { QuickBookingModal } from './components/QuickBookingModal';
import { FloatingActions } from './components/FloatingActions';
import { AdminLogin } from './components/admin/AdminLogin';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { BookingSearchQuery, RouteSchedule, AdminUser, LandingContent } from './types';
import { landingContentService } from './services/landingContentService';

export default function App() {
  // Navigation state: 'landing' | 'admin-login' | 'admin-dashboard'
  const [currentView, setCurrentView] = useState<'landing' | 'admin-login' | 'admin-dashboard'>('landing');
  const [currentUser, setCurrentUser] = useState<AdminUser | null>(null);

  // Landing page content state
  const [landingContent, setLandingContent] = useState<LandingContent>(landingContentService.getContent());

  // Booking modal state
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [activeSearchQuery, setActiveSearchQuery] = useState<BookingSearchQuery | null>(null);
  const [activeRoute, setActiveRoute] = useState<RouteSchedule | null>(null);

  // Lắng nghe cập nhật từ Landing Content Service
  useEffect(() => {
    const unsub = landingContentService.subscribe((updated) => {
      setLandingContent(updated);
    });
    return () => unsub();
  }, []);

  // Khôi phục phiên đăng nhập Admin nếu có trong localStorage
  useEffect(() => {
    try {
      const storedSession = localStorage.getItem('hongmanh_admin_session');
      if (storedSession) {
        const user: AdminUser = JSON.parse(storedSession);
        setCurrentUser(user);
      }
    } catch (e) {
      console.error('Lỗi phân tích phiên admin:', e);
    }

    // Lắng nghe hash URL để hỗ trợ mở trực tiếp #admin hoặc #login
    const handleHashChange = () => {
      const hash = window.location.hash.toLowerCase();
      if (hash === '#admin' || hash === '#dashboard') {
        const stored = localStorage.getItem('hongmanh_admin_session');
        if (stored) {
          setCurrentView('admin-dashboard');
        } else {
          setCurrentView('admin-login');
        }
      } else if (hash === '#login') {
        setCurrentView('admin-login');
      } else if (hash === '#home' || hash === '' || hash === '#gallery' || hash === '#schedule') {
        setCurrentView('landing');
      }
    };

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Điều hướng vào trang Quản trị
  const handleNavigateToAdmin = () => {
    if (currentUser) {
      setCurrentView('admin-dashboard');
      window.location.hash = '#admin';
    } else {
      setCurrentView('admin-login');
      window.location.hash = '#login';
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Đăng nhập thành công
  const handleLoginSuccess = (user: AdminUser) => {
    setCurrentUser(user);
    setCurrentView('admin-dashboard');
    window.location.hash = '#admin';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Đăng xuất Admin
  const handleLogout = () => {
    localStorage.removeItem('hongmanh_admin_session');
    setCurrentUser(null);
    setCurrentView('landing');
    window.location.hash = '#home';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Quay lại Landing Page
  const handleBackToLanding = () => {
    setCurrentView('landing');
    window.location.hash = '#home';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Xử lý tìm kiếm chuyến từ Hero Form
  const handleSearchBooking = (query: BookingSearchQuery) => {
    setActiveSearchQuery(query);
    setActiveRoute(null);
    setIsBookingModalOpen(true);
  };

  // Xử lý chọn tuyến xe từ ScheduleSection
  const handleSelectRoute = (route: RouteSchedule) => {
    setActiveRoute(route);
    setActiveSearchQuery(null);
    setIsBookingModalOpen(true);
  };

  // Xử lý gọi hotline nhanh
  const handleQuickCall = () => {
    setIsBookingModalOpen(true);
  };

  // Render View Admin Dashboard
  if (currentView === 'admin-dashboard' && currentUser) {
    return (
      <AdminDashboard
        user={currentUser}
        onLogout={handleLogout}
        onBackToLanding={handleBackToLanding}
      />
    );
  }

  // Render View Admin Login
  if (currentView === 'admin-login') {
    return (
      <AdminLogin
        onLoginSuccess={handleLoginSuccess}
        onBackToHome={handleBackToLanding}
      />
    );
  }

  // Render Landing Page mặc định
  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100 flex flex-col selection:bg-amber-500 selection:text-slate-950 font-sans">
      {/* Navbar Header */}
      <Navbar
        onOpenBooking={() => setIsBookingModalOpen(true)}
        onNavigateToAdmin={handleNavigateToAdmin}
        isAdminView={false}
      />

      {/* Main Sections */}
      <main className="flex-grow">
        {/* 1. Hero Section với banner lớn và form đặt vé */}
        {landingContent.visibility.hero && (
          <HeroSection
            onSearch={handleSearchBooking}
            onQuickCall={handleQuickCall}
          />
        )}

        {/* 2. Lịch trình xuất bến & Sơ đồ điểm dừng Quốc Lộ 19 */}
        {landingContent.visibility.schedule && (
          <ScheduleSection onSelectRoute={handleSelectRoute} />
        )}

        {/* 3. Dịch vụ gửi hàng & chuyển phát hỏa tốc QL19 */}
        {landingContent.visibility.cargo && <CargoSection />}

        {/* 4. Tiện ích 5 sao & Hạng xe Limousine VIP 81H-037.61 */}
        {landingContent.visibility.features && <FeaturesSection />}

        {/* 5. Google Maps & Vị trí bến bãi, chỉ đường */}
        {landingContent.visibility.maps && <GoogleMapsSection />}

        {/* 6. Thư viện hình ảnh thực tế tự động đồng bộ từ Database */}
        {landingContent.visibility.gallery && (
          <Gallery onNavigateToAdmin={handleNavigateToAdmin} />
        )}

        {/* 7. Giới thiệu: Uy tín, kinh nghiệm 10+ năm và cam kết */}
        {landingContent.visibility.about && <AboutSection />}

        {/* 8. Đánh giá từ hành khách thực tế */}
        {landingContent.visibility.testimonials && <TestimonialsSection />}
      </main>

      {/* Footer chi tiết */}
      <Footer onNavigateToAdmin={handleNavigateToAdmin} />

      {/* Nút Gọi Hotline & Zalo Nổi */}
      {landingContent.visibility.floatingActions && (
        <FloatingActions onOpenBooking={() => setIsBookingModalOpen(true)} />
      )}

      {/* Modal Đặt Vé Nhanh & Chọn Phòng/Ghế */}
      <QuickBookingModal
        isOpen={isBookingModalOpen}
        onClose={() => setIsBookingModalOpen(false)}
        searchQuery={activeSearchQuery}
        selectedRoute={activeRoute}
      />
    </div>
  );
}
