import React from 'react';
import { Package, Clock, ShieldCheck, Truck, Phone, ArrowRight, CheckCircle2, MapPin, AlertCircle } from 'lucide-react';
import { configService } from '../services/configService';

export const CargoSection: React.FC = () => {
  const config = configService.getConfig();

  const cargoRates = [
    {
      type: 'Tài liệu, Giấy tờ, Hồ sơ hỏa tốc',
      time: 'Giao trong 3 - 4 tiếng',
      price: 'Từ 50.000đ',
      desc: 'Bảo quản chống thấm nước, phong bì niêm phong giao tận tay người nhận.',
      highlight: 'Hỏa Tốc',
    },
    {
      type: 'Bưu phẩm, Quà biếu, Hàng nhẹ (< 10kg)',
      time: 'Nhận ngay trong ngày',
      price: 'Từ 80.000đ - 100.000đ',
      desc: 'Quần áo, mỹ phẩm, quà quê, thuốc men gửi xe đưa đón tận nơi chu đáo.',
      highlight: 'Phổ Biến Nhất',
    },
    {
      type: 'Nông sản, Đặc sản, Hàng nặng / cồng kềnh',
      time: 'Sắp xếp khoang riêng sạch sẽ',
      price: 'Từ 120.000đ - 250.000đ',
      desc: 'Cà phê, tiêu hạt, trái cây Tây Nguyên, hải sản Bình Định đóng thùng xốp bảo quản mát.',
      highlight: 'Bảo Đảm 100%',
    },
  ];

  return (
    <section id="cargo" className="py-20 lg:py-24 bg-[#080c15] text-white border-b border-white/[0.08] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Tiêu đề & Giới thiệu dịch vụ gửi hàng */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold uppercase tracking-wider mb-3">
              <Package className="w-3.5 h-3.5" />
              <span>Chuyển phát nhanh QL19 trong ngày</span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight">
              Dịch Vụ Gửi Hàng & Chuyển Phát Hỏa Tốc
            </h2>
            <p className="text-slate-400 text-sm mt-1 max-w-xl">
              Nhận hàng dọc tuyến Gia Lai ⇄ Bình Định, phát nhanh chỉ sau 3-4 giờ di chuyển. Bảo hiểm hàng hóa an toàn, nguyên đai nguyên kiện.
            </p>
          </div>

          <a
            href={`tel:${config.hotline1.replace(/[^0-9]/g, '')}`}
            className="inline-flex items-center gap-2.5 px-5 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs sm:text-sm shadow-xl shadow-emerald-500/20 transition-all self-start md:self-auto cursor-pointer"
            title="Gọi gửi hàng hỏa tốc"
          >
            <Phone className="w-4 h-4" />
            <span>Hotline Gửi Hàng: {config.hotline1}</span>
          </a>
        </div>

        {/* 3 Bảng cước vận chuyển chuẩn SEO */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {cargoRates.map((rate, idx) => (
            <div
              key={idx}
              className="rounded-3xl bg-[#111726]/80 border border-white/[0.08] hover:border-emerald-400/50 p-6 flex flex-col justify-between transition-all duration-300 shadow-xl group hover:-translate-y-1"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[10px] font-extrabold px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 uppercase tracking-wider">
                    {rate.highlight}
                  </span>
                  <div className="w-8 h-8 rounded-xl bg-white/[0.05] flex items-center justify-center text-slate-400 group-hover:text-emerald-400 transition-colors">
                    <Truck className="w-4 h-4" />
                  </div>
                </div>

                <h3 className="text-base font-black text-white group-hover:text-emerald-300 transition-colors mb-2">
                  {rate.type}
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed mb-4">
                  {rate.desc}
                </p>

                <div className="flex items-center gap-2 text-xs text-slate-300 py-2 px-3 rounded-xl bg-white/[0.03] border border-white/[0.05] mb-4">
                  <Clock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>Thời gian nhận: <strong>{rate.time}</strong></span>
                </div>
              </div>

              <div className="pt-4 border-t border-white/[0.08] flex items-center justify-between">
                <div>
                  <span className="text-[11px] text-slate-400 block">Cước phí ước tính:</span>
                  <span className="text-xl font-black text-emerald-400">{rate.price}</span>
                </div>
                <a
                  href={`tel:${config.hotline1.replace(/[^0-9]/g, '')}`}
                  className="p-2 rounded-xl bg-white/[0.05] hover:bg-emerald-500 hover:text-slate-950 text-white transition-colors"
                  title="Gọi gửi hàng"
                >
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          ))}
        </div>

        {/* Thông tin 2 đầu văn phòng nhận hàng & Quy trình ký gửi */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          
          {/* Văn phòng nhận hàng */}
          <div className="lg:col-span-7 rounded-3xl bg-[#111726]/60 border border-white/[0.08] p-6 sm:p-7 shadow-xl">
            <h4 className="text-sm font-extrabold text-white uppercase tracking-wider flex items-center gap-2 mb-4 pb-3 border-b border-white/[0.06]">
              <MapPin className="w-4 h-4 text-emerald-400" />
              <span>Điểm Tiếp Nhận & Trả Hàng 2 Đầu Tỉnh</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06]">
                <div className="text-xs font-bold text-amber-400 mb-1 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-400" />
                  <span>Đầu Gia Lai:</span>
                </div>
                <p className="text-xs text-white font-semibold">
                  32A Nguyễn Trãi, TT. Ia Kha, Huyện Ia Grai
                </p>
                <p className="text-[11px] text-slate-400 mt-1">
                  Đón trả hàng tại: TP. Pleiku, Đak Pơ, An Khê dọc QL19.
                </p>
                <div className="text-[10px] text-emerald-400 mt-2 font-medium">
                  Giờ gom hàng: Trước 05h00 sáng mỗi ngày
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06]">
                <div className="text-xs font-bold text-orange-400 mb-1 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-orange-400" />
                  <span>Đầu Bình Định:</span>
                </div>
                <p className="text-xs text-white font-semibold">
                  TT. Tăng Bạt Hổ, Hoài Ân & Bồng Sơn
                </p>
                <p className="text-[11px] text-slate-400 mt-1">
                  Đón trả hàng tại: Phù Cát, Phù Mỹ, Hoài Nhơn theo lộ trình.
                </p>
                <div className="text-[10px] text-emerald-400 mt-2 font-medium">
                  Giờ gom hàng: Trước 10h00 sáng mỗi ngày
                </div>
              </div>
            </div>

            <div className="mt-4 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-300/90 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>Hỗ trợ giao hàng tận tay tại nhà ở các khu vực trung tâm hoặc hẹn lấy hàng tại các điểm dừng cố định trên Quốc Lộ 19.</span>
            </div>
          </div>

          {/* Cam kết dịch vụ vận chuyển */}
          <div className="lg:col-span-5 rounded-3xl bg-gradient-to-br from-[#111726] to-[#151f33] border border-white/[0.08] p-6 sm:p-7 shadow-xl flex flex-col justify-between">
            <div>
              <h4 className="text-sm font-extrabold text-white uppercase tracking-wider flex items-center gap-2 mb-4 pb-3 border-b border-white/[0.06]">
                <ShieldCheck className="w-4 h-4 text-amber-400" />
                <span>Cam Kết Vận Chuyển Hồng Mạnh</span>
              </h4>

              <ul className="space-y-3 text-xs text-slate-300">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span><strong>Không thất lạc:</strong> Ghi chép mã vận đơn và số điện thoại người nhận rõ ràng, gọi báo trước khi giao 15 phút.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span><strong>Khoang để hàng riêng biệt:</strong> Hàng hóa không để chung với khoang ghế ngồi hành khách, đảm bảo vệ sinh.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span><strong>Bồi thường 100%:</strong> Đền bù thỏa đáng theo giá trị hàng hóa nếu xảy ra móp méo, hư hỏng do vận chuyển.</span>
                </li>
              </ul>
            </div>

            <div className="mt-6 pt-4 border-t border-white/[0.08] flex items-center justify-between text-xs">
              <span className="text-slate-400">Tư vấn cước phí gửi hàng:</span>
              <a
                href={`tel:${config.hotline1.replace(/[^0-9]/g, '')}`}
                className="font-bold text-amber-400 hover:text-amber-300"
              >
                {config.hotline1} (Gọi ngay)
              </a>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
