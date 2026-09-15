import React, { useState, useEffect, useRef } from 'react';
import { BookingSearchQuery, LandingContent } from '../types';
import { configService } from '../services/configService';
import { landingContentService } from '../services/landingContentService';
import { 
  Bus, 
  MapPin, 
  Calendar, 
  Clock, 
  ArrowRight, 
  Phone, 
  Sparkles, 
  ShieldCheck, 
  Navigation, 
  Eye,
  CheckCircle2,
  Users,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

interface HeroSectionProps {
  onSearch: (query: BookingSearchQuery) => void;
  onQuickCall: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onSearch,
  onQuickCall,
}) => {
  const [config, setConfig] = useState(configService.getConfig());
  const [landingContent, setLandingContent] = useState<LandingContent>(landingContentService.getContent());
  const [origin, setOrigin] = useState('Ia Grai (32A Nguyễn Trãi - TT. Ia Kha)');
  const [destination, setDestination] = useState('Hoài Ân (Bồng Sơn, Phù Mỹ, Bình Dương)');
  const [departureDate, setDepartureDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [seatCount, setSeatCount] = useState(1);

  useEffect(() => {
    const unsub1 = configService.subscribe((updated) => setConfig(updated));
    const unsub2 = landingContentService.subscribe((updated) => setLandingContent(updated));
    return () => {
      unsub1();
      unsub2();
    };
  }, []);

  // Danh sách hình ảnh trải nghiệm thực tế xe lấy từ cấu hình Admin
  const showcaseList = (landingContent.hero.experienceShowcase && landingContent.hero.experienceShowcase.length > 0)
    ? landingContent.hero.experienceShowcase
    : [
        {
          id: 'front',
          tabLabel: 'Ngoại thất',
          url: '/images/xe-hong-manh-dau-81H03761.svg',
          title: `${config.vehicleModel} ${config.licensePlate}`,
          tag: 'Ngoại thất đời mới 2025',
        },
        {
          id: 'ceiling',
          tabLabel: 'Trần LED 3D',
          url: '/images/tran-xe-led-la-ban-3d.svg',
          title: 'Trần LED Ánh Sao La Bàn 3D',
          tag: 'Ánh sáng dịu êm thư giãn',
        },
        {
          id: 'interior',
          tabLabel: 'Ghế VIP',
          url: '/images/khoang-ghe-vip-sunray.svg',
          title: 'Ghế Bọc Da VIP Êm Ái',
          tag: 'Ngả lưng thoải mái, sạc điện thoại',
        },
        {
          id: 'map',
          tabLabel: 'Lộ trình',
          url: '/images/ban-do-quoc-lo-19.svg',
          title: 'Cung Đường QL19 Gia Lai ⇄ Bình Định',
          tag: 'Qua Pleiku, Đak Pơ, An Khê, Phù Cát',
        },
      ];

  const [activeTabId, setActiveTabId] = useState(showcaseList[0]?.id || 'front');

  useEffect(() => {
    if (showcaseList.length > 0 && !showcaseList.some((item) => item.id === activeTabId)) {
      setActiveTabId(showcaseList[0].id);
    }
  }, [showcaseList, activeTabId]);

  const tabContainerRef = useRef<HTMLDivElement>(null);
  const [touchStartPos, setTouchStartPos] = useState<{ x: number; y: number } | null>(null);
  const [touchDeltaX, setTouchDeltaX] = useState<number>(0);
  const [dragStartPos, setDragStartPos] = useState<number | null>(null);
  const [isMouseDragging, setIsMouseDragging] = useState(false);

  const handleNextSlide = () => {
    const currentIndex = showcaseList.findIndex((item) => item.id === activeTabId);
    if (currentIndex === -1) return;
    const nextIndex = (currentIndex + 1) % showcaseList.length;
    setActiveTabId(showcaseList[nextIndex].id);
  };

  const handlePrevSlide = () => {
    const currentIndex = showcaseList.findIndex((item) => item.id === activeTabId);
    if (currentIndex === -1) return;
    const prevIndex = (currentIndex - 1 + showcaseList.length) % showcaseList.length;
    setActiveTabId(showcaseList[prevIndex].id);
  };

  // Tự động cuộn tab đang chọn vào giữa trên thanh tab khi chuyển slide
  useEffect(() => {
    const activeBtn = tabContainerRef.current?.querySelector(`[data-tab-id="${activeTabId}"]`) as HTMLElement;
    if (activeBtn) {
      activeBtn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
  }, [activeTabId]);

  // Cảm ứng vuốt chạm trên điện thoại (Touch Events)
  const onTouchStart = (e: React.TouchEvent) => {
    setTouchStartPos({ x: e.touches[0].clientX, y: e.touches[0].clientY });
    setTouchDeltaX(0);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    if (!touchStartPos) return;
    const currentX = e.touches[0].clientX;
    const currentY = e.touches[0].clientY;
    const diffX = currentX - touchStartPos.x;
    const diffY = currentY - touchStartPos.y;
    // Nhận diện chuyển động ngang để không cản trở cuộn trang dọc
    if (Math.abs(diffX) > Math.abs(diffY)) {
      setTouchDeltaX(diffX);
    }
  };

  const onTouchEnd = () => {
    if (touchDeltaX < -40) {
      handleNextSlide(); // Vuốt sang trái -> Chuyển slide tiếp theo
    } else if (touchDeltaX > 40) {
      handlePrevSlide(); // Vuốt sang phải -> Chuyển slide trước đó
    }
    setTouchStartPos(null);
    setTouchDeltaX(0);
  };

  // Kéo thả bằng chuột trên máy tính (Mouse Drag Events)
  const onMouseDown = (e: React.MouseEvent) => {
    setDragStartPos(e.clientX);
    setIsMouseDragging(true);
  };

  const onMouseMove = (e: React.MouseEvent) => {
    if (!isMouseDragging || dragStartPos === null) return;
    const diffX = e.clientX - dragStartPos;
    if (diffX < -50) {
      handleNextSlide();
      setIsMouseDragging(false);
      setDragStartPos(null);
    } else if (diffX > 50) {
      handlePrevSlide();
      setIsMouseDragging(false);
      setDragStartPos(null);
    }
  };

  const onMouseUp = () => {
    setIsMouseDragging(false);
    setDragStartPos(null);
  };

  const currentShowcase = showcaseList.find((item) => item.id === activeTabId) || showcaseList[0];
  const experienceTitle = landingContent.hero.experienceTitle || `Trải nghiệm thực tế xe ${config.licensePlate}`;
  const vehicleStats = (landingContent.hero.vehicleStats && landingContent.hero.vehicleStats.length > 0)
    ? landingContent.hero.vehicleStats
    : [
        { label: 'Dòng xe', value: 'JAC Sunray VIP', highlight: false },
        { label: 'Thời gian chạy', value: '~3h30 - 3h45', highlight: true },
        { label: 'Cự ly', value: '~190 km (QL19)', highlight: false },
      ];

  const handleSwapRoute = () => {
    const temp = origin;
    setOrigin(destination);
    setDestination(temp);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch({
      origin,
      destination,
      departureDate,
      passengers: seatCount,
    });
  };

  return (
    <section
      id="home"
      className="relative pt-28 pb-16 lg:pt-36 lg:pb-24 bg-[#090d16] text-white overflow-hidden border-b border-white/[0.08]"
    >
      {/* Background Ambience & Grid Pattern */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[600px] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-500/[0.12] via-transparent to-transparent blur-3xl" />
        <div className="absolute top-1/3 -left-32 w-96 h-96 bg-blue-600/[0.05] rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-amber-600/[0.04] rounded-full blur-3xl" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top Header Badge & Tagline */}
        <div className="text-center max-w-3xl mx-auto mb-10 lg:mb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.05] border border-amber-500/30 text-amber-400 text-xs font-bold tracking-wide mb-4 backdrop-blur-md shadow-lg shadow-amber-500/5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>{landingContent.hero.badgeText || 'ĐANG NHẬN VÉ HÔM NAY & CÁC NGÀY TỚI'}</span>
            <span className="text-slate-600">•</span>
            <span className="text-white">BIỂN SỐ {config.licensePlate}</span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black tracking-tight leading-[1.15]">
            {landingContent.hero.mainHeading ? (
              <span className="text-white">{landingContent.hero.mainHeading}</span>
            ) : (
              <>
                Đẳng Cấp Limousine Thương Gia <br />
                <span className="font-display italic font-normal text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-amber-400 to-amber-500">
                  Gia Lai ⇄ Bình Định
                </span>
              </>
            )}
          </h1>

          <p className="mt-4 text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
            {landingContent.hero.subHeading ||
              'Hành trình êm dịu, xuất bến đúng giờ cam kết, đón trả tận nơi tại nhà và sảnh sân bay Phù Cát. Phục vụ tận tâm bằng dàn xe Limousine đời mới.'}
          </p>

          {/* Quick highlights / tags do Admin tùy chỉnh */}
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mt-5 text-xs text-slate-300">
            {landingContent.hero.highlightTags && landingContent.hero.highlightTags.length > 0 ? (
              landingContent.hero.highlightTags.map((tag, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1 rounded-full bg-white/[0.04] border border-amber-400/20 text-slate-200 flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" />
                  <span>{tag}</span>
                </span>
              ))
            ) : (
              <>
                <span className="px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-amber-400" />
                  <span>Gia Lai: <strong>{config.morningDepartureTime}</strong> • Bình Định: <strong>{config.returnDepartureTime}</strong></span>
                </span>
                <span className="px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-amber-400" />
                  <span>Đón trả tận nhà & ga Phù Cát</span>
                </span>
              </>
            )}
          </div>
        </div>

        {/* Bố Cục 2 Cột Đẳng Cấp: Trình Chiếu Xe Trực Quan & Bảng Đặt Chỗ Nhanh */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          
          {/* Cột Trái (7 Cột): Showcase Trực Quan Dàn Xe VIP Hồng Mạnh */}
          <div className="lg:col-span-7 flex flex-col justify-between rounded-3xl bg-[#111726]/80 border border-white/[0.08] p-5 sm:p-7 shadow-2xl backdrop-blur-xl relative overflow-hidden group">
            
            {/* Thanh Tab Chuyển Góc Nhìn Trực Quan */}
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-white/[0.08]">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-amber-400 shrink-0" />
                <span className="text-xs font-extrabold uppercase tracking-wider text-slate-300">
                  {experienceTitle}
                </span>
              </div>

              <div
                ref={tabContainerRef}
                className="flex items-center gap-1 bg-black/40 p-1 rounded-xl border border-white/[0.06] overflow-x-auto max-w-[60%] sm:max-w-none scroll-smooth"
              >
                {showcaseList.map((item) => (
                  <button
                    key={item.id}
                    data-tab-id={item.id}
                    type="button"
                    onClick={() => setActiveTabId(item.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                      activeTabId === item.id
                        ? 'bg-amber-400 text-slate-950 font-bold shadow-sm'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {item.tabLabel}
                  </button>
                ))}
              </div>
            </div>

            {/* Khung Ảnh Lớn Tương Tác - Hỗ Trợ Vuốt Chạm / Kéo Trượt Qua Slide Khác Bằng Tay */}
            <div
              onTouchStart={onTouchStart}
              onTouchMove={onTouchMove}
              onTouchEnd={onTouchEnd}
              onMouseDown={onMouseDown}
              onMouseMove={onMouseMove}
              onMouseUp={onMouseUp}
              onMouseLeave={onMouseUp}
              className="relative aspect-[16/10] my-4 rounded-2xl overflow-hidden bg-black/50 border border-white/[0.06] select-none touch-pan-y cursor-grab active:cursor-grabbing group/slider"
            >
              <img
                key={currentShowcase?.id}
                src={currentShowcase?.url || '/images/xe-hong-manh-dau-81H03761.svg'}
                alt={currentShowcase?.title || 'Ảnh xe Hồng Mạnh'}
                referrerPolicy="no-referrer"
                onError={(e) => {
                  const target = e.currentTarget;
                  if (!target.src.includes('xe-hong-manh-duoi-81H03761.svg')) {
                    target.src = '/images/xe-hong-manh-duoi-81H03761.svg';
                  }
                }}
                className="w-full h-full object-cover transition-all duration-300 animate-in fade-in zoom-in-95 group-hover:scale-102 pointer-events-none"
              />

              {/* Nút Chuyển Ảnh Trái (Vuốt hoặc Bấm) */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handlePrevSlide();
                }}
                aria-label="Xem ảnh trước"
                className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-black/65 hover:bg-black/90 text-white flex items-center justify-center backdrop-blur-md border border-white/20 transition-all opacity-85 hover:opacity-100 active:scale-90 shadow-xl cursor-pointer z-10"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              {/* Nút Chuyển Ảnh Phải (Vuốt hoặc Bấm) */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleNextSlide();
                }}
                aria-label="Xem ảnh tiếp theo"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-black/65 hover:bg-black/90 text-white flex items-center justify-center backdrop-blur-md border border-white/20 transition-all opacity-85 hover:opacity-100 active:scale-90 shadow-xl cursor-pointer z-10"
              >
                <ChevronRight className="w-5 h-5" />
              </button>

              {/* Chỉ báo slide dạng chấm trên điện thoại */}
              <div className="absolute top-3 right-3 flex items-center gap-1.5 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/10 sm:hidden z-10">
                {showcaseList.map((item, idx) => (
                  <span
                    key={item.id || idx}
                    className={`h-1.5 rounded-full transition-all ${
                      item.id === activeTabId ? 'w-4 bg-amber-400' : 'w-1.5 bg-white/40'
                    }`}
                  />
                ))}
              </div>

              {/* Tag chú thích góc dưới */}
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between p-3 rounded-xl bg-slate-950/80 backdrop-blur-md border border-white/[0.1] z-10">
                <div>
                  <div className="text-xs font-extrabold text-white">
                    {currentShowcase?.title}
                  </div>
                  <div className="text-[11px] text-amber-400 font-medium">
                    {currentShowcase?.tag}
                  </div>
                </div>

                <span className="text-[11px] px-2.5 py-1 rounded-lg bg-white/[0.08] text-slate-300 border border-white/[0.1] hidden sm:inline-flex items-center gap-1">
                  <Eye className="w-3 h-3 text-amber-400" /> Ảnh chụp thực tế
                </span>
              </div>
            </div>

            {/* Thông số & Tuyến chính dưới ảnh */}
            {vehicleStats.length > 0 && (
              <div
                className={`grid gap-3 pt-3 border-t border-white/[0.08] text-center ${
                  vehicleStats.length === 1
                    ? 'grid-cols-1'
                    : vehicleStats.length === 2
                    ? 'grid-cols-2'
                    : vehicleStats.length === 4
                    ? 'grid-cols-2 sm:grid-cols-4'
                    : 'grid-cols-3'
                }`}
              >
                {vehicleStats.map((stat, idx) => (
                  <div key={idx} className="p-2 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                    <div className="text-[11px] text-slate-400">{stat.label}</div>
                    <div className={`text-xs font-bold mt-0.5 ${stat.highlight ? 'text-amber-400' : 'text-white'}`}>
                      {stat.value}
                    </div>
                  </div>
                ))}
              </div>
            )}

          </div>

          {/* Cột Phải (5 Cột): Form Giữ Chỗ Trực Tuyến Sang Trọng */}
          <div className="lg:col-span-5 rounded-3xl bg-[#0c1220]/95 border border-white/[0.12] p-6 sm:p-7 shadow-2xl shadow-black/80 backdrop-blur-2xl flex flex-col justify-between relative overflow-hidden">
            {/* Ambient Gold Glow Corner */}
            <div className="absolute -top-16 -right-16 w-36 h-36 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />

            <div>
              <div className="flex items-center justify-between pb-4 border-b border-white/[0.08] mb-5">
                <div className="flex items-center gap-2.5">
                  {config.showLogo !== false && (config.logoUrl || '/images/logo-hong-manh.png') ? (
                    <div className="w-10 h-10 rounded-2xl overflow-hidden bg-slate-900 border border-amber-400/40 p-0.5 shadow-md shrink-0 flex items-center justify-center">
                      <img
                        src={config.logoUrl || '/images/logo-hong-manh.png'}
                        alt={config.brandName}
                        className="w-full h-full object-contain rounded-xl"
                        onError={(e) => {
                          e.currentTarget.src = '/images/logo-hong-manh.png';
                        }}
                      />
                    </div>
                  ) : (
                    <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-amber-400/20 to-amber-500/10 border border-amber-400/30 text-amber-400 flex items-center justify-center font-black shadow-inner shrink-0">
                      <Bus className="w-4.5 h-4.5" />
                    </div>
                  )}
                  <div>
                    <h3 className="text-base font-extrabold text-white">Đặt Chỗ Trực Tuyến</h3>
                    <p className="text-[11px] text-slate-400">Giữ chỗ tức thì • Đón tận nơi</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-400 border border-amber-500/30 uppercase tracking-wider block">
                    Giá linh hoạt
                  </span>
                  <span className="text-[10px] text-slate-400 mt-0.5 block">Theo chặng đón trả</span>
                </div>
              </div>

              <form onSubmit={handleFormSubmit} className="space-y-4">
                
                {/* Điểm đi */}
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5 flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-amber-400" /> Điểm khởi hành (Gia Lai)
                    </span>
                    <span className="text-[10px] text-amber-400/80 font-medium">Xuất bến 05h00</span>
                  </label>
                  <div className="relative">
                    <select
                      value={origin}
                      onChange={(e) => setOrigin(e.target.value)}
                      className="w-full pl-3.5 pr-8 py-2.5 rounded-xl bg-[#070a14] border border-white/[0.12] text-white text-xs sm:text-sm font-medium focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 transition-all cursor-pointer shadow-inner"
                    >
                      <option value="Ia Grai (32A Nguyễn Trãi - TT. Ia Kha)">Bến Ia Grai (32A Nguyễn Trãi - TT. Ia Kha)</option>
                      <option value="TP. Pleiku (Đón trả tận nhà)">TP. Pleiku (Đón trả tận nhà theo yêu cầu)</option>
                      <option value="Huyện Đak Pơ (Dọc QL19)">Huyện Đak Pơ (Dọc Quốc Lộ 19)</option>
                      <option value="Thị xã An Khê (Dọc QL19)">Thị xã An Khê (Dọc Quốc Lộ 19)</option>
                    </select>
                  </div>
                </div>

                {/* Nút Đảo Chiều Tuyến Xe */}
                <div className="flex justify-center -my-1">
                  <button
                    type="button"
                    onClick={handleSwapRoute}
                    className="p-1.5 rounded-full bg-white/[0.04] hover:bg-white/[0.1] border border-white/[0.1] hover:border-amber-400/40 text-amber-400 text-xs flex items-center gap-1.5 px-3 transition-all cursor-pointer shadow-sm hover:scale-105"
                    title="Đổi chiều đi - về"
                  >
                    <Navigation className="w-3 h-3 rotate-90 text-amber-400" />
                    <span className="text-[10px] font-semibold text-slate-300">Đổi chiều tuyến xe</span>
                  </button>
                </div>

                {/* Điểm đến */}
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5 flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-orange-400" /> Điểm đến (Bình Định)
                    </span>
                    <span className="text-[10px] text-orange-400/80 font-medium">Xuất bến 10h00</span>
                  </label>
                  <div className="relative">
                    <select
                      value={destination}
                      onChange={(e) => setDestination(e.target.value)}
                      className="w-full pl-3.5 pr-8 py-2.5 rounded-xl bg-[#070a14] border border-white/[0.12] text-white text-xs sm:text-sm font-medium focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 transition-all cursor-pointer shadow-inner"
                    >
                      <option value="Hoài Ân (Bồng Sơn, Phù Mỹ, Bình Dương)">Hoài Ân (Bồng Sơn, Phù Mỹ, Bình Dương)</option>
                      <option value="Sân Bay Phù Cát (Đón trả sảnh ga bay)">Sân Bay Phù Cát (Đón trả sảnh ga bay)</option>
                      <option value="Thị xã Bồng Sơn (Bình Định)">Thị xã Bồng Sơn (Bình Định)</option>
                      <option value="Huyện Phù Mỹ (Bình Định)">Huyện Phù Mỹ (Bình Định)</option>
                    </select>
                  </div>
                </div>

                {/* Ngày đi & Số lượng ghế */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-amber-400" /> Ngày xuất phát
                    </label>
                    <input
                      type="date"
                      min={new Date().toISOString().split('T')[0]}
                      value={departureDate}
                      onChange={(e) => setDepartureDate(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-[#070a14] border border-white/[0.12] text-white text-xs sm:text-sm font-medium focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 cursor-pointer shadow-inner"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5 flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-amber-400" /> Số lượng vé
                    </label>
                    <select
                      value={seatCount}
                      onChange={(e) => setSeatCount(Number(e.target.value))}
                      className="w-full px-3 py-2.5 rounded-xl bg-[#070a14] border border-white/[0.12] text-white text-xs sm:text-sm font-medium focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 cursor-pointer shadow-inner"
                    >
                      <option value={1}>1 vé</option>
                      <option value={2}>2 vé</option>
                      <option value={3}>3 vé</option>
                      <option value={4}>4 vé</option>
                      <option value={9}>Bao nguyên xe VIP</option>
                    </select>
                  </div>
                </div>

                {/* Thông báo giá linh hoạt */}
                <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.08] flex items-center justify-between text-xs">
                  <span className="text-slate-400">Số lượng ({seatCount} vé):</span>
                  <span className="font-extrabold text-amber-400 text-xs sm:text-sm">
                    {seatCount === 9 ? 'Bao nguyên xe (Liên hệ ưu đãi)' : 'Giá linh hoạt theo chặng'}
                  </span>
                </div>

                {/* Nút hành động */}
                <div className="pt-1">
                  <button
                    type="submit"
                    id="hero-btn-book-now"
                    className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-300 via-amber-400 to-amber-500 hover:from-amber-200 hover:to-amber-400 text-slate-950 font-black text-sm tracking-wide shadow-xl shadow-amber-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer transform hover:-translate-y-0.5 border border-amber-300/40"
                  >
                    <span>Chọn Chỗ Ngồi Trực Tiếp</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </form>
            </div>

            {/* Quick call hotline */}
            <div className="mt-4 pt-3 border-t border-white/[0.08] flex items-center justify-between text-xs">
              <span className="text-slate-400 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>Không thu phí giữ chỗ</span>
              </span>
              <a
                href={`tel:${config.hotline1.replace(/[^0-9]/g, '')}`}
                className="text-amber-400 hover:text-amber-300 font-bold flex items-center gap-1.5 transition-colors"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Hotline: {config.hotline1}</span>
              </a>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
};
