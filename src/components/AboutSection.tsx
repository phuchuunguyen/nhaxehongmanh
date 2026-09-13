import React, { useState, useEffect } from 'react';
import { Award, ShieldCheck, HeartHandshake, Users, Sparkles, CheckCircle2, MapPin, Clock, Utensils } from 'lucide-react';
import { landingContentService } from '../services/landingContentService';
import { LandingAboutContent } from '../types';

export const AboutSection: React.FC = () => {
  const [aboutData, setAboutData] = useState<LandingAboutContent>(
    landingContentService.getContent().about
  );

  useEffect(() => {
    const unsub = landingContentService.subscribe((updated) => {
      setAboutData(updated.about);
    });
    return () => unsub();
  }, []);

  const defaultIcons = [Award, ShieldCheck, HeartHandshake, Users];

  return (
    <section id="about" className="py-20 lg:py-24 bg-[#090d16] text-white border-b border-white/[0.08] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          
          {/* Cột Trái: Trưng Bày Hình Ảnh Xe & Trạm Dừng */}
          <div className="lg:col-span-5 space-y-4">
            <div className="relative rounded-3xl overflow-hidden border border-white/[0.1] shadow-2xl bg-[#111726] group">
              <img
                src="/images/tran-xe-led-la-ban-3d.svg"
                alt="Nội thất xe Limousine Hồng Mạnh trần LED ánh sao la bàn 3D"
                referrerPolicy="no-referrer"
                className="w-full h-72 sm:h-80 object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="p-4 bg-[#111726] border-t border-white/[0.08] flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-extrabold px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 border border-amber-500/30 uppercase">
                    Xe VIP 81H-037.61
                  </span>
                  <div className="text-xs font-bold text-white mt-1">Trần LED ánh sao la bàn 3D đổi màu nghệ thuật</div>
                </div>
                <span className="text-[11px] text-slate-400">JAC Sunray</span>
              </div>
            </div>

            {/* Hai Đầu Bến Đón Khách Chính Thức */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-4 rounded-2xl bg-[#111726] border border-white/[0.08] shadow-lg">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-400 mb-1">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Bến đón Gia Lai</span>
                </div>
                <p className="text-xs text-slate-300 font-medium">
                  32A Nguyễn Trãi, TT. Ia Kha, Huyện Ia Grai
                </p>
                <div className="text-[11px] text-slate-500 mt-1">Xuất phát lúc: 05h00 sáng</div>
              </div>

              <div className="p-4 rounded-2xl bg-[#111726] border border-white/[0.08] shadow-lg">
                <div className="flex items-center gap-2 text-xs font-bold text-orange-400 mb-1">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Bến đón Bình Định</span>
                </div>
                <p className="text-xs text-slate-300 font-medium">
                  TT. Tăng Bạt Hổ, Huyện Hoài Ân & Phù Cát
                </p>
                <div className="text-[11px] text-slate-500 mt-1">Xuất phát lúc: 10h00 sáng</div>
              </div>
            </div>

            {/* Banner Điểm Dừng Chân Ẩm Thực */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/20 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-400/20 text-amber-400 flex items-center justify-center shrink-0">
                <Utensils className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-white">Trạm dừng chân ẩm thực Tây Nguyên</div>
                <p className="text-[11px] text-slate-400">Dừng nghỉ nhà sàn, thưởng thức cơm lam gà nướng than hoa trứ danh.</p>
              </div>
            </div>
          </div>

          {/* Cột Phải: Nội Dung Giới Thiệu & Cam Kết */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{aboutData.badge || 'Về Nhà Xe Hồng Mạnh (Gia Lai ⇄ Bình Định)'}</span>
            </div>

            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight leading-tight">
              {aboutData.title || (
                <>
                  Tận Tâm Trên Từng Cung Đường, <br />
                  <span className="font-display italic text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-amber-400 to-amber-500">
                    Kết Nối Phố Núi Gia Lai & Biển Đẹp Bình Định
                  </span>
                </>
              )}
            </h2>

            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              {aboutData.description1 ||
                'Tọa lạc tại 32A Nguyễn Trãi - TT. Ia Kha - Huyện Ia Grai - Tỉnh Gia Lai, Nhà xe Hồng Mạnh tự hào là cầu nối tin cậy cho hàng vạn lượt hành khách mỗi năm.'}
            </p>

            {aboutData.description2 && (
              <p className="text-slate-400 text-xs sm:text-sm leading-relaxed">
                {aboutData.description2}
              </p>
            )}

            {/* 4 Thống Kê Số Liệu Thực Tế */}
            {aboutData.stats && aboutData.stats.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-2">
                {aboutData.stats.map((st) => (
                  <div key={st.id} className="p-3.5 rounded-2xl bg-[#111726] border border-white/[0.08] text-center shadow-md">
                    <div className="text-xl sm:text-2xl font-black text-amber-400 font-mono">{st.value}</div>
                    <div className="text-[11px] font-bold text-slate-200 mt-1">{st.label}</div>
                  </div>
                ))}
              </div>
            )}

            {/* Trụ Cột Giá Trị / Cam kết do Admin tùy biến */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-white/[0.08]">
              {aboutData.highlights.map((item, idx) => {
                const IconComponent = defaultIcons[idx % defaultIcons.length] || Award;
                return (
                  <div key={item.id || idx} className="p-4 rounded-2xl bg-[#111726]/70 border border-white/[0.08] hover:border-amber-400/40 transition-colors">
                    <div className="flex items-center gap-2.5 mb-1.5">
                      <div className="w-8 h-8 rounded-xl bg-amber-400/10 text-amber-400 flex items-center justify-center">
                        <IconComponent className="w-4 h-4" />
                      </div>
                      <h4 className="text-xs sm:text-sm font-bold text-white">{item.title}</h4>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed pl-10.5">{item.desc}</p>
                  </div>
                );
              })}
            </div>

          </div>

        </div>
      </div>
    </section>
  );
};
