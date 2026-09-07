import React from 'react';
import { Star, CheckCircle2, MessageSquare, Quote, Heart } from 'lucide-react';

export const TestimonialsSection: React.FC = () => {
  const reviews = [
    {
      name: 'Anh Trần Tuấn Hùng',
      title: 'Hành khách thường xuyên',
      route: 'Tuyến Ia Grai ⇄ Sân Bay Phù Cát',
      initials: 'TH',
      rating: 5,
      content: 'Tôi đi công tác từ Ia Grai xuống sân bay Phù Cát mỗi tháng. Bác tài đón tận nhà lúc 05h00 sáng rất đúng giờ, xe chạy êm ru, sạc điện thoại đầy pin khi tới nơi. Lái xe cẩn thận, không bao giờ phóng nhanh vượt ẩu.',
      date: 'Tháng 2/2025',
    },
    {
      name: 'Chị Nguyễn Thị Lan',
      title: 'Khách gia đình du lịch',
      route: 'Tuyến Pleiku ⇄ Hoài Ân (Bình Định)',
      initials: 'NL',
      rating: 5,
      content: 'Xe Limousine 81H-037.61 trần ánh sao đổi màu đẹp lung linh, hai con nhỏ nhà mình lên xe là ngủ say sưa suốt đường đèo An Khê. Bác tài rất nhã nhặn, dừng trạm cơm lam gà nướng ăn rất ngon và sạch sẽ.',
      date: 'Tháng 1/2025',
    },
    {
      name: 'Bác Lê Văn Doanh',
      title: 'Bà con tuyến Ia Kha ⇄ Bồng Sơn',
      route: 'Tuyến Gia Lai ⇄ Bồng Sơn & Phù Mỹ',
      initials: 'LD',
      rating: 5,
      content: 'Người lớn tuổi như tôi đi xe sợ nhất mùi xe và cảnh nhồi nhét. Đi xe Hồng Mạnh thì yên tâm 100%, ghế da ngả êm ái, phụ xe xách vali tận tay, giá vé 160.000đ rõ ràng niêm yết. Tôi chỉ chọn Hồng Mạnh mỗi lần về quê!',
      date: 'Tháng 2/2025',
    },
  ];

  return (
    <section className="py-20 lg:py-24 bg-[#0a0e17] text-white border-b border-white/[0.08] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-bold uppercase tracking-wider mb-3">
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Đánh giá từ khách hàng thực tế</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight">
            Niềm Tin Yêu Trên Mọi Cung Đường
          </h2>
          <p className="text-slate-400 text-sm sm:text-base mt-2">
            Sự hài lòng và an tâm của bà con Gia Lai ⇄ Bình Định là động lực lớn nhất của Nhà xe Hồng Mạnh.
          </p>
        </div>

        {/* 3 Thẻ Đánh Giá Sang Trọng */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {reviews.map((rev, idx) => (
            <div
              key={idx}
              className="rounded-3xl bg-[#111726]/80 border border-white/[0.08] hover:border-amber-400/40 p-6 sm:p-7 flex flex-col justify-between shadow-xl transition-all duration-300 relative group"
            >
              <div className="absolute top-6 right-6 opacity-10 group-hover:opacity-20 transition-opacity">
                <Quote className="w-10 h-10 text-amber-400" />
              </div>

              <div>
                {/* 5 sao */}
                <div className="flex items-center gap-1 text-amber-400 mb-3">
                  {[...Array(rev.rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>

                <div className="text-[11px] font-bold text-amber-400/90 mb-3 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                  <span>{rev.route}</span>
                </div>

                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed italic mb-6">
                  "{rev.content}"
                </p>
              </div>

              {/* Thông tin hành khách */}
              <div className="flex items-center gap-3 pt-4 border-t border-white/[0.08]">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 text-slate-950 font-black text-xs flex items-center justify-center shadow-md shrink-0">
                  {rev.initials}
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-white flex items-center gap-1.5">
                    <span>{rev.name}</span>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  </h4>
                  <p className="text-[11px] text-slate-400">{rev.title} • {rev.date}</p>
                </div>
              </div>

            </div>
          ))}
        </div>

      </div>
    </section>
  );
};
