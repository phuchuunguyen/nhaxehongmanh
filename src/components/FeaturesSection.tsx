import React, { useState, useEffect } from 'react';
import { 
  Armchair, 
  Clock, 
  MapPin, 
  Tv, 
  Wifi, 
  Coffee, 
  Sparkles, 
  ShieldCheck,
  Zap,
  CheckCircle2
} from 'lucide-react';
import { landingContentService } from '../services/landingContentService';
import { LandingFeatureItem } from '../types';

export const FeaturesSection: React.FC = () => {
  const [features, setFeatures] = useState<LandingFeatureItem[]>(
    landingContentService.getContent().features
  );

  useEffect(() => {
    const unsub = landingContentService.subscribe((updated) => {
      setFeatures(updated.features);
    });
    return () => unsub();
  }, []);

  const getIcon = (type?: string) => {
    switch (type) {
      case 'tv':
        return Tv;
      case 'clock':
        return Clock;
      case 'mapPin':
        return MapPin;
      case 'wifi':
        return Wifi;
      case 'coffee':
        return Coffee;
      case 'shield':
        return ShieldCheck;
      case 'zap':
        return Zap;
      case 'armchair':
      default:
        return Armchair;
    }
  };

  return (
    <section id="features" className="py-20 lg:py-24 bg-[#090d16] text-white border-b border-white/[0.08] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-bold uppercase tracking-wider mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Tiện nghi xe JAC Sunray 81H-037.61</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight">
            Trải Nghiệm Thượng Lưu Trên Mỗi Cung Đường
          </h2>
          <p className="text-slate-400 text-sm sm:text-base mt-2">
            Mỗi chi tiết trên xe Hồng Mạnh đều được chăm chút kỹ lưỡng để mang lại chuyến đi êm dịu, an toàn và sang trọng nhất.
          </p>
        </div>

        {/* Grid Thẻ Tiện Nghi Đẳng Cấp do Admin Quản Trị */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((item) => {
            const IconComponent = getIcon(item.iconType);
            return (
              <div
                key={item.id}
                className="p-6 sm:p-7 rounded-3xl bg-[#111726]/80 border border-white/[0.08] hover:border-amber-400/50 hover:bg-[#151e33] transition-all duration-300 group flex flex-col justify-between shadow-xl"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-5">
                    <div className="w-12 h-12 rounded-2xl bg-amber-400/10 text-amber-400 border border-amber-500/20 flex items-center justify-center group-hover:scale-105 group-hover:bg-amber-400 group-hover:text-slate-950 transition-all">
                      <IconComponent className="w-6 h-6 stroke-[2]" />
                    </div>
                    {item.tag && (
                      <span className="text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full bg-white/[0.05] border border-white/[0.08] text-slate-300">
                        {item.tag}
                      </span>
                    )}
                  </div>

                  <h3 className="text-base sm:text-lg font-black text-white group-hover:text-amber-300 transition-colors mb-2">
                    {item.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                    {item.desc}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-white/[0.06] flex items-center gap-1.5 text-xs text-amber-400/90 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Tiêu chuẩn trang bị sẵn 100%</span>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};

