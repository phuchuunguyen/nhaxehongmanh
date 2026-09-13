import React, { useState } from 'react';
import { 
  MapPin, 
  Star, 
  Navigation, 
  ExternalLink, 
  CheckCircle2, 
  Compass, 
  Phone, 
  Building2, 
  Info,
  ChevronRight
} from 'lucide-react';
import { configService } from '../services/configService';

export const GoogleMapsSection: React.FC = () => {
  const config = configService.getConfig();
  const [activeTab, setActiveTab] = useState<'gialai' | 'binhdinh'>('gialai');

  // Google Maps Search Query URL
  const googleMapsUrlGiaLai = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('Nhà xe Hồng Mạnh 32A Nguyễn Trãi Thị trấn Ia Kha Ia Grai Gia Lai')}`;
  const googleMapsUrlBinhDinh = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('Nhà xe Hồng Mạnh Hoài Ân Bình Định')}`;
  const googleReviewUrl = `https://search.google.com/local/writereview?placeid=ChIJplaceholder`;

  return (
    <section id="maps" className="py-20 lg:py-24 bg-[#090d16] text-white border-b border-white/[0.08] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold uppercase tracking-wider mb-3">
              <MapPin className="w-3.5 h-3.5" />
              <span>Google Maps & Vị Trí Bến Bãi</span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight">
              Bản Đồ Bến Đón & Chỉ Đường Google Maps
            </h2>
            <p className="text-slate-400 text-sm mt-1 max-w-xl">
              Dễ dàng tra cứu vị trí bến đỗ, chỉ đường bằng Google Maps trên điện thoại và đóng góp đánh giá trải nghiệm thực tế.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={activeTab === 'gialai' ? googleMapsUrlGiaLai : googleMapsUrlBinhDinh}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs sm:text-sm shadow-lg shadow-blue-600/20 transition-all cursor-pointer"
            >
              <Navigation className="w-4 h-4" />
              <span>Mở Google Maps chỉ đường</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-70" />
            </a>
          </div>
        </div>

        {/* Khối chính: Chọn bến đỗ & Xem thông tin chi tiết */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-12">
          
          {/* Cột Trái: Thông tin 2 đầu bến xe */}
          <div className="lg:col-span-5 space-y-4">
            
            {/* Tab chọn đầu bến */}
            <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-[#111726] border border-white/[0.08]">
              <button
                onClick={() => setActiveTab('gialai')}
                className={`py-2.5 px-3 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  activeTab === 'gialai'
                    ? 'bg-amber-400 text-slate-950 shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>Bến Ia Grai, Gia Lai</span>
              </button>
              <button
                onClick={() => setActiveTab('binhdinh')}
                className={`py-2.5 px-3 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  activeTab === 'binhdinh'
                    ? 'bg-amber-400 text-slate-950 shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>Bến Hoài Ân, Bình Định</span>
              </button>
            </div>

            {/* Chi tiết bến đang chọn */}
            <div className="p-6 rounded-3xl bg-[#111726]/90 border border-white/[0.08] shadow-xl space-y-4">
              {activeTab === 'gialai' ? (
                <>
                  <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
                    <div>
                      <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded bg-amber-500/20 text-amber-400 uppercase">
                        Trụ Sở Chính Gia Lai
                      </span>
                      <h3 className="text-base font-black text-white mt-1.5">
                        {config.stationGiaLaiName}
                      </h3>
                    </div>
                    <div className="w-10 h-10 rounded-2xl bg-amber-400/10 text-amber-400 flex items-center justify-center">
                      <Compass className="w-5 h-5" />
                    </div>
                  </div>

                  <div className="space-y-2.5 text-xs text-slate-300">
                    <div className="flex items-start gap-2.5">
                      <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      <span><strong>Địa chỉ:</strong> {config.stationGiaLaiAddress}</span>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <Navigation className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span><strong>Đón khách:</strong> Tận nhà tại TT. Ia Kha, Ia Grai, các xã lân cận và nội thành TP. Pleiku.</span>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <Phone className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      <span><strong>Hotline trực bến:</strong> <a href={`tel:${config.hotline1}`} className="text-amber-400 font-bold">{config.hotline1}</a></span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between">
                    <span className="text-[11px] text-slate-400">Giờ xe xuất bến đi Bình Định:</span>
                    <span className="text-xs font-black text-white bg-white/[0.05] px-2.5 py-1 rounded-lg">
                      {config.morningDepartureTime} Sáng Hàng Ngày
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
                    <div>
                      <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded bg-orange-500/20 text-orange-400 uppercase">
                        Đầu Tuyến Bình Định
                      </span>
                      <h3 className="text-base font-black text-white mt-1.5">
                        {config.stationBinhDinhName}
                      </h3>
                    </div>
                    <div className="w-10 h-10 rounded-2xl bg-orange-400/10 text-orange-400 flex items-center justify-center">
                      <Compass className="w-5 h-5" />
                    </div>
                  </div>

                  <div className="space-y-2.5 text-xs text-slate-300">
                    <div className="flex items-start gap-2.5">
                      <MapPin className="w-4 h-4 text-orange-400 shrink-0 mt-0.5" />
                      <span><strong>Địa chỉ đón trả:</strong> {config.stationBinhDinhAddress}</span>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <Navigation className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span><strong>Khu vực phục vụ:</strong> Sân bay Phù Cát (đưa đón sảnh bay), TX. Bồng Sơn, Phù Mỹ, Hoài Nhơn, Hoài Ân.</span>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <Phone className="w-4 h-4 text-orange-400 shrink-0 mt-0.5" />
                      <span><strong>Hotline đón khách:</strong> <a href={`tel:${config.hotline1}`} className="text-amber-400 font-bold">{config.hotline1}</a></span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between">
                    <span className="text-[11px] text-slate-400">Giờ xe xuất bến về Gia Lai:</span>
                    <span className="text-xs font-black text-white bg-white/[0.05] px-2.5 py-1 rounded-lg">
                      {config.returnDepartureTime} Trưa Hàng Ngày
                    </span>
                  </div>
                </>
              )}
            </div>

            {/* Nút gửi đánh giá 5 sao */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/10 via-amber-400/5 to-transparent border border-amber-500/20 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-amber-400/20 text-amber-400 flex items-center justify-center shrink-0">
                  <Star className="w-4 h-4 fill-amber-400" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white">Bạn vừa có chuyến đi hài lòng?</div>
                  <div className="text-[11px] text-slate-400">Đánh giá 5 sao để ủng hộ đội ngũ tài xế Hồng Mạnh</div>
                </div>
              </div>
              <a
                href={`https://www.google.com/search?q=${encodeURIComponent('Nhà xe Hồng Mạnh 81H-037.61 Gia Lai')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shrink-0 transition-all flex items-center gap-1.5 shadow-md shadow-amber-500/20"
              >
                <span>Viết Đánh Giá</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </a>
            </div>

          </div>

          {/* Cột Phải: Sơ đồ bản đồ trực quan + Lộ trình hành trình QL19 */}
          <div className="lg:col-span-7 rounded-3xl bg-[#111726]/60 border border-white/[0.08] p-6 shadow-xl relative overflow-hidden">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-200 flex items-center gap-2">
                <Navigation className="w-4 h-4 text-amber-400" />
                <span>Hành Trình Kết Nối Gia Lai - Bình Định</span>
              </span>
              <span className="text-[11px] text-emerald-400 font-semibold">
                Quốc Lộ 19 Đèo An Khê
              </span>
            </div>

            {/* Hình ảnh bản đồ minh họa tuyến đường */}
            <div className="relative rounded-2xl overflow-hidden border border-white/[0.08] mb-4 group aspect-[16/9] bg-black/40">
              <img
                src="/images/ban-do-quoc-lo-19.svg"
                alt="Bản đồ lộ trình di chuyển Quốc Lộ 19 Nhà Xe Hồng Mạnh"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b0f19] via-transparent to-transparent opacity-80" />
              
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between bg-[#111726]/90 backdrop-blur-md px-4 py-2.5 rounded-xl border border-white/[0.1]">
                <div className="flex items-center gap-2 text-xs font-bold text-white">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span>Ia Grai / Pleiku ⇄ An Khê ⇄ Sân Bay Phù Cát ⇄ Hoài Ân</span>
                </div>
                <a
                  href={activeTab === 'gialai' ? googleMapsUrlGiaLai : googleMapsUrlBinhDinh}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-bold text-amber-400 hover:text-amber-300 flex items-center gap-1"
                >
                  <span>Chỉ đường</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>

            {/* Hộp checklist 4 bước tối ưu Google Maps cho chủ xe (SEO Guidance) */}
            <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06] space-y-2 text-xs">
              <div className="flex items-center gap-2 text-amber-400 font-bold text-xs uppercase tracking-wider mb-1">
                <Info className="w-3.5 h-3.5" />
                <span>Hướng Dẫn Phát Triển Google Doanh Nghiệp (Google Business Profile)</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-300 text-[11px]">
                <div className="flex items-start gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Xác minh địa điểm văn phòng 32A Nguyễn Trãi trên Google Maps.</span>
                </div>
                <div className="flex items-start gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Gắn link website vào mục trang web của Google Doanh Nghiệp.</span>
                </div>
                <div className="flex items-start gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Cập nhật số hotline 098.152.4444 và giờ phục vụ hàng ngày (04:30 - 22:00).</span>
                </div>
                <div className="flex items-start gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Nhờ hành khách quen sau mỗi chuyến đi để lại nhận xét và 5 sao uy tín.</span>
                </div>
              </div>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
};
