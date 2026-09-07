import React from 'react';
import { Award, ShieldCheck, HeartHandshake, Users, Sparkles, CheckCircle2 } from 'lucide-react';

export const AboutSection: React.FC = () => {
  const highlights = [
    {
      icon: Award,
      title: 'Hơn 10 Năm Phục Vụ',
      desc: 'Thương hiệu vận tải hành khách uy tín hàng đầu, được hàng triệu khách hàng tin yêu.',
    },
    {
      icon: ShieldCheck,
      title: 'An Toàn Là Sinh Mệnh',
      desc: 'Xe kiểm định định kỳ mỗi tuần, tài xế kinh nghiệm trên 10 năm, kiểm tra nồng độ cồn 100%.',
    },
    {
      icon: HeartHandshake,
      title: 'Tận Tâm - Chu Đáo',
      desc: 'Phục vụ ân cần như người thân, hỗ trợ đón trả tận nơi, mang vác hành lý chu đáo.',
    },
    {
      icon: Users,
      title: 'Giá Vé Minh Bạch',
      desc: 'Niêm yết công khai, không tăng giá vô cớ vào dịp lễ tết, không phụ thu bất kỳ chi phí nào.',
    },
  ];

  return (
    <section id="about" className="py-20 bg-slate-900 border-t border-slate-800 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Cột trái: Hình ảnh giới thiệu thực tế & Thống kê */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              {/* Ảnh chính */}
              <div className="relative rounded-2xl overflow-hidden border border-slate-800 shadow-2xl">
                <img
                  src="https://images.unsplash.com/photo-1570125909232-eb263c188f7e?q=80&w=1200&auto=format&fit=crop"
                  alt="Nhà xe Hồng Mạnh uy tín"
                  className="w-full h-80 sm:h-96 object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 text-white">
                  <span className="text-xs font-bold px-2.5 py-1 rounded bg-amber-500 text-slate-950 uppercase tracking-wider">
                    Cam Kết Vàng
                  </span>
                  <p className="font-semibold text-sm mt-1">Nội thất sang trọng - Không gian riêng tư tối đa</p>
                </div>
              </div>

              {/* Badge nổi bật số năm kinh nghiệm */}
              <div className="absolute -bottom-6 -right-4 sm:right-6 bg-gradient-to-br from-amber-500 to-orange-600 text-slate-950 p-5 rounded-2xl shadow-2xl border-2 border-slate-900 flex items-center gap-4">
                <div className="text-3xl sm:text-4xl font-black leading-none">10+</div>
                <div className="text-xs font-bold leading-tight uppercase">
                  Năm Uy Tín <br />
                  <span className="text-slate-900/80 font-medium">Bắc - Trung - Nam</span>
                </div>
              </div>
            </div>
          </div>

          {/* Cột phải: Nội dung văn bản giới thiệu */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-amber-400 text-xs font-semibold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Về Nhà Xe Hồng Mạnh</span>
            </div>

            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight leading-tight">
              Tận Tâm Trên Từng Chặng Đường, <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-400 font-display italic">
                Nâng Tầm Trải Nghiệm Xe Khách Việt
              </span>
            </h2>

            <p className="text-slate-300 text-base leading-relaxed">
              Khởi đầu từ những chuyến xe chở niềm vui và sự an tâm của bà con liên tỉnh, 
              <strong className="text-white font-semibold"> Nhà xe Hồng Mạnh</strong> đã không ngừng đổi mới để trở thành 
              thương hiệu xe khách Limousine phòng VIP hàng đầu. Chúng tôi hiểu rằng mỗi chuyến đi không chỉ là việc di chuyển, 
              mà là sự gửi gắm an toàn và thời gian quý báu của mỗi hành khách.
            </p>

            <div className="space-y-3 pt-2">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <p className="text-sm text-slate-300">
                  <strong className="text-white">Dàn xe Limousine đời mới:</strong> 100% xe vận hành đời 2024 - 2026, trang bị hệ thống chống sốc bóng hơi tiên tiến nhất, mang đến giấc ngủ êm ru như tại khách sạn.
                </p>
              </div>

              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <p className="text-sm text-slate-300">
                  <strong className="text-white">Không nhồi nhét - Chạy đúng giờ:</strong> Cam kết giữ đúng vị trí giường đã đặt, xuất bến đúng giờ, không dừng đỗ đón khách dọc đường làm mất thời gian của quý khách.
                </p>
              </div>

              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <p className="text-sm text-slate-300">
                  <strong className="text-white">Tiện ích phục vụ chu đáo:</strong> Nước suối đóng chai tinh khiết, khăn lạnh tiệt trùng, wifi 5G không giới hạn, cổng sạc điện thoại tại từng cabin riêng biệt.
                </p>
              </div>
            </div>

            {/* 4 Trụ cột cam kết */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-800">
              {highlights.map((item, idx) => (
                <div key={idx} className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 hover:border-slate-700 transition-colors">
                  <div className="flex items-center gap-3 mb-1.5">
                    <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center">
                      <item.icon className="w-4 h-4" />
                    </div>
                    <h4 className="text-sm font-bold text-white">{item.title}</h4>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed pl-11">{item.desc}</p>
                </div>
              ))}
            </div>

          </div>

        </div>
      </div>
    </section>
  );
};
