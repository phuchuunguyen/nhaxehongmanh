import React from 'react';
import { Star, Quote, CheckCircle2, User } from 'lucide-react';

export const TestimonialsSection: React.FC = () => {
  const reviews = [
    {
      name: 'Anh Trần Tuấn Hùng',
      title: 'Doanh nhân - Tuyến Hà Nội ⇄ Nam Định',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop',
      rating: 5,
      content: 'Tôi đi công tác Hà Nội - Nam Định hàng tuần, thử qua nhiều nhà xe nhưng chỉ ưng nhất Hồng Mạnh. Xe xuất bến cực kỳ đúng giờ, phòng nằm riêng tư có rèm che, máy lạnh mát dịu và không bao giờ có mùi xe khó chịu.',
      date: 'Tháng 1/2025',
    },
    {
      name: 'Chị Mai Lan Phương',
      title: 'Khách du lịch Hà Nội ⇄ Sapa',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=200&auto=format&fit=crop',
      rating: 5,
      content: 'Gia đình mình đi Sapa đặt cabin đôi của Hồng Mạnh. Giường nằm êm ái massage rung dễ chịu, các cháu nhỏ ngủ say sưa suốt chặng đường. Bác tài lái rất điềm đạm, qua đèo dốc không hề bị say xe.',
      date: 'Tháng 2/2025',
    },
    {
      name: 'Bác Lê Khắc Doanh',
      title: 'Cán bộ hưu trí - Tuyến Hà Nội ⇄ Nghệ An',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=200&auto=format&fit=crop',
      rating: 5,
      content: 'Người già như tôi sợ nhất là cảnh bắt khách nhồi nhét hay phóng nhanh vượt ẩu. Đi xe Hồng Mạnh thấy an tâm tuyệt đối, phụ xe nhã nhặn xách vali tận tay, nước suối bánh ngọt đầy đủ. Rất văn minh!',
      date: 'Tháng 1/2025',
    },
  ];

  return (
    <section className="py-20 bg-slate-900/60 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center max-w-3xl mx-auto mb-14">
          <span className="inline-block px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold uppercase tracking-wider mb-3">
            Đánh Giá Của Khách Hàng
          </span>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-white">
            Niềm Tin Từ Hàng Trăm Nghìn Chuyến Đi
          </h2>
          <p className="text-slate-400 text-sm sm:text-base mt-2">
            Sự hài lòng và an tâm của quý khách là động lực để đội ngũ Nhà xe Hồng Mạnh nỗ lực nâng cao chất lượng mỗi ngày.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {reviews.map((rev, idx) => (
            <div
              key={idx}
              className="bg-slate-950 border border-slate-800/90 rounded-2xl p-6 flex flex-col justify-between hover:border-amber-500/40 transition-colors shadow-lg relative group"
            >
              <div>
                {/* 5 sao */}
                <div className="flex items-center gap-1 text-amber-400 mb-3">
                  {[...Array(rev.rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400" />
                  ))}
                </div>

                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed italic mb-6">
                  "{rev.content}"
                </p>
              </div>

              {/* Thông tin khách hàng */}
              <div className="flex items-center gap-3 pt-4 border-t border-slate-800/80">
                <img
                  src={rev.avatar}
                  alt={rev.name}
                  className="w-10 h-10 rounded-full object-cover border border-slate-700"
                />
                <div>
                  <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                    <span>{rev.name}</span>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  </h4>
                  <p className="text-[11px] text-slate-400">{rev.title}</p>
                </div>
              </div>

            </div>
          ))}
        </div>

      </div>
    </section>
  );
};
