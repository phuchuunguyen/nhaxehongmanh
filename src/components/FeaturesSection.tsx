import React from 'react';
import { 
  ShieldCheck, 
  Sparkles, 
  Wifi, 
  Tv, 
  Coffee, 
  Clock, 
  Headphones, 
  Zap,
  Armchair
} from 'lucide-react';

export const FeaturesSection: React.FC = () => {
  const features = [
    {
      icon: Armchair,
      title: 'Giường Nằm Massage Riêng Biệt',
      desc: 'Khoang phòng VIP với rèm che kín đáo, đệm bọc da nhập khẩu êm ái cùng hệ thống massage 8 chế độ.',
    },
    {
      icon: Clock,
      title: 'Xuất Bến Đúng Giờ 100%',
      desc: 'Cam kết chạy đúng tuyến, đúng giờ niêm yết. Nói không với tình trạng nhồi nhét hay câu giờ bắt khách.',
    },
    {
      icon: Wifi,
      title: 'Wifi 5G & Cổng Sạc Type-C',
      desc: 'Trang bị wifi băng thông cao phục vụ làm việc giải trí, kèm cổng sạc nhanh đa năng tại mỗi phòng.',
    },
    {
      icon: Coffee,
      title: 'Nước Uống & Khăn Lạnh Miễn Phí',
      desc: 'Phục vụ nước khoáng tinh khiết, khăn ướt diệt khuẩn và bánh ngọt nhẹ cho hành trình đường dài.',
    },
    {
      icon: Tv,
      title: 'Màn Hình Smart TV Riêng',
      desc: 'Mỗi giường sở hữu 1 màn hình giải trí sắc nét, kho phim ảnh, YouTube và tai nghe cách âm chất lượng cao.',
    },
    {
      icon: ShieldCheck,
      title: 'Bảo Hiểm & An Toàn Tuyệt Đối',
      desc: '100% hành khách được bảo hiểm trọn gói. Đội ngũ bác tài có thâm niên, tay lái điềm đạm, vững vàng.',
    },
  ];

  return (
    <section id="features" className="py-20 bg-slate-950 border-t border-slate-800/80 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <span className="inline-block px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold uppercase tracking-wider mb-3">
            Tiện Nghi Hạng Thương Gia
          </span>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-white">
            Trải Nghiệm Đẳng Cấp 5 Sao Trên Mỗi Chuyến Đi
          </h2>
          <p className="text-slate-400 text-sm sm:text-base mt-2">
            Mỗi chi tiết trên xe Hồng Mạnh đều được chăm chút kỹ lưỡng để hành trình của quý khách trở nên nhẹ nhàng, thư thái như ở nhà.
          </p>
        </div>

        {/* Grid 6 Tiện ích */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((item, idx) => (
            <div
              key={idx}
              className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 hover:border-amber-500/40 hover:bg-slate-900 transition-all duration-300 group"
            >
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center mb-4 group-hover:scale-110 group-hover:bg-amber-400 group-hover:text-slate-950 transition-all duration-300">
                <item.icon className="w-6 h-6 stroke-[2]" />
              </div>
              <h3 className="text-base font-bold text-white mb-2 group-hover:text-amber-400 transition-colors">
                {item.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};
