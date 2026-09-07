import React from 'react';
import { Award, ShieldCheck, HeartHandshake, Users, Sparkles, CheckCircle2, MapPin, Clock, Utensils } from 'lucide-react';

export const AboutSection: React.FC = () => {
  const highlights = [
    {
      icon: Award,
      title: 'Hơn 10 Năm Uy Tín',
      desc: 'Thương hiệu vận tải được bà con Gia Lai và Bình Định trọn niềm tin yêu, thân quen trên từng chuyến đi.',
    },
    {
      icon: ShieldCheck,
      title: 'An Toàn Chuẩn Mực',
      desc: 'Đội ngũ bác tài thâm niên, tay lái điềm đạm, xe bảo dưỡng kỹ thuật nghiêm ngặt trước mỗi chuyến xuất bến.',
    },
    {
      icon: HeartHandshake,
      title: 'Đưa Đón Tận Tình',
      desc: 'Hỗ trợ đón trả tận nhà, phụ xe nhiệt tình xách hành lý, ân cần hỗ trợ người lớn tuổi và trẻ nhỏ.',
    },
    {
      icon: Users,
      title: 'Giá Vé Niêm Yết Rõ Ràng',
      desc: 'Bán đúng giá vé công khai (160.000đ), không phụ thu thất thường, không tăng giá vô lý dịp lễ tết.',
    },
  ];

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
              <span>Về Nhà Xe Hồng Mạnh (Gia Lai ⇄ Bình Định)</span>
            </div>

            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight leading-tight">
              Tận Tâm Trên Từng Cung Đường, <br />
              <span className="font-display italic text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-amber-400 to-amber-500">
                Kết Nối Phố Núi Gia Lai & Biển Đẹp Bình Định
              </span>
            </h2>

            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              Tọa lạc tại <strong className="text-white">32A Nguyễn Trãi - TT. Ia Kha - Huyện Ia Grai - Tỉnh Gia Lai</strong>, 
              <strong className="text-amber-400"> Nhà xe Hồng Mạnh</strong> tự hào là cầu nối tin cậy cho hàng vạn lượt hành khách mỗi năm. 
              Chuyên tuyến cố định hàng ngày kết nối <strong>Ia Grai ⇄ Pleiku ⇄ Sân bay Phù Cát ⇄ Phù Mỹ ⇄ Bình Dương ⇄ Bồng Sơn ⇄ Hoài Ân</strong>.
            </p>

            <div className="space-y-3 pt-1">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-1" />
                <p className="text-xs sm:text-sm text-slate-300">
                  <strong className="text-white">Limousine JAC Sunray VIP 81H-037.61:</strong> Không gian rộng thoáng, ghế đệm bọc da cao cấp, hệ thống trần ánh sao la bàn 3D thư giãn, sạc pin đa năng từng ghế.
                </p>
              </div>

              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-1" />
                <p className="text-xs sm:text-sm text-slate-300">
                  <strong className="text-white">Lịch chạy chuẩn xác 100%:</strong> Xuất bến 05h00 sáng tại Gia Lai và 10h00 sáng tại Hoài Ân. Đúng giờ cam kết, trả khách tận nơi và trung chuyển sân bay Phù Cát kịp giờ bay.
                </p>
              </div>

              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-1" />
                <p className="text-xs sm:text-sm text-slate-300">
                  <strong className="text-white">Dịch vụ gửi hàng hỏa tốc:</strong> Nhận chuyển phát bưu phẩm, thư từ, hàng hóa cẩn thận, giao nhận trong ngày an toàn tuyệt đối.
                </p>
              </div>
            </div>

            {/* 4 Trụ Cột Giá Trị */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-white/[0.08]">
              {highlights.map((item, idx) => (
                <div key={idx} className="p-4 rounded-2xl bg-[#111726]/70 border border-white/[0.08] hover:border-amber-400/40 transition-colors">
                  <div className="flex items-center gap-2.5 mb-1.5">
                    <div className="w-8 h-8 rounded-xl bg-amber-400/10 text-amber-400 flex items-center justify-center">
                      <item.icon className="w-4 h-4" />
                    </div>
                    <h4 className="text-xs sm:text-sm font-bold text-white">{item.title}</h4>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed pl-10.5">{item.desc}</p>
                </div>
              ))}
            </div>

          </div>

        </div>
      </div>
    </section>
  );
};
