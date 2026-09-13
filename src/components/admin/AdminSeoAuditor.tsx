import React, { useState, useEffect } from 'react';
import { 
  Search, 
  CheckCircle2, 
  AlertTriangle, 
  AlertCircle, 
  RefreshCw, 
  ExternalLink, 
  Globe, 
  Share2, 
  Code2, 
  Building2, 
  ArrowRight,
  Sparkles,
  Info,
  Copy,
  Check,
  ShieldCheck,
  Smartphone
} from 'lucide-react';
import { seoAuditService, SeoAuditReport, SeoAuditItem } from '../../services/seoAuditService';
import { configService } from '../../services/configService';

interface AdminSeoAuditorProps {
  onNavigateToSettings?: () => void;
}

export const AdminSeoAuditor: React.FC<AdminSeoAuditorProps> = ({ onNavigateToSettings }) => {
  const [report, setReport] = useState<SeoAuditReport>(() => seoAuditService.runAudit());
  const [isScanning, setIsScanning] = useState(false);
  const [filter, setFilter] = useState<'all' | 'issues' | 'meta' | 'social' | 'schema' | 'business'>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleScan = () => {
    setIsScanning(true);
    setTimeout(() => {
      const newReport = seoAuditService.runAudit();
      setReport(newReport);
      setIsScanning(false);
    }, 400);
  };

  useEffect(() => {
    const unsub = configService.subscribe(() => {
      setReport(seoAuditService.runAudit());
    });
    return () => unsub();
  }, []);

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2500);
    });
  };

  const filteredItems = report.items.filter((item) => {
    if (filter === 'issues') return item.status === 'error' || item.status === 'warning';
    if (filter === 'meta') return item.category === 'meta';
    if (filter === 'social') return item.category === 'opengraph' || item.category === 'twitter';
    if (filter === 'schema') return item.category === 'structured_data';
    if (filter === 'business') return item.category === 'business_seo';
    return true;
  });

  const getStatusBadge = (status: SeoAuditItem['status']) => {
    switch (status) {
      case 'passed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-bold">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Đạt chuẩn</span>
          </span>
        );
      case 'warning':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-bold">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Cần tối ưu</span>
          </span>
        );
      case 'error':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-400 text-xs font-bold">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>Thiếu thông tin</span>
          </span>
        );
    }
  };

  const titleItem = report.items.find((i) => i.id === 'title');
  const descItem = report.items.find((i) => i.id === 'meta-description');
  const ogImageItem = report.items.find((i) => i.id === 'og-tags');

  return (
    <div className="space-y-6">
      
      {/* Top Banner Cảnh báo nếu có lỗi thiếu thông tin */}
      {report.errorCount > 0 ? (
        <div className="p-4 rounded-2xl bg-rose-950/40 border border-rose-500/40 text-rose-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-500/20 text-rose-400 border border-rose-500/30 flex items-center justify-center shrink-0">
              <AlertCircle className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm sm:text-base font-black text-white">
                Phát hiện {report.errorCount} trường SEO & Meta Tag bắt buộc còn thiếu!
              </h4>
              <p className="text-xs text-rose-300/90 mt-0.5">
                Các trường này rất quan trọng để website xuất hiện trên trang 1 Google và hiển thị hình ảnh khi gửi link qua Zalo.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setFilter('issues')}
            className="px-4 py-2 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-bold text-xs shadow-md transition-all cursor-pointer shrink-0"
          >
            Xem các mục cần khắc phục ({report.errorCount + report.warningCount})
          </button>
        </div>
      ) : report.warningCount > 0 ? (
        <div className="p-4 rounded-2xl bg-amber-950/40 border border-amber-500/40 text-amber-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm sm:text-base font-black text-white">
                Website đã đủ meta tags cơ bản, còn {report.warningCount} trường có thể tối ưu thêm
              </h4>
              <p className="text-xs text-amber-300/90 mt-0.5">
                Tối ưu thêm độ dài mô tả và từ khóa địa phương để tiếp cận nhiều khách hàng hơn.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setFilter('issues')}
            className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shadow-md transition-all cursor-pointer shrink-0"
          >
            Xem gợi ý tối ưu
          </button>
        </div>
      ) : (
        <div className="p-4 rounded-2xl bg-emerald-950/40 border border-emerald-500/30 text-emerald-200 flex items-center justify-between gap-3 shadow-xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm sm:text-base font-black text-white">
                Tất cả Meta Tags & Trường SEO đều đạt chuẩn 100%!
              </h4>
              <p className="text-xs text-emerald-300/90 mt-0.5">
                Sẵn sàng cho Google lập chỉ mục (indexing), hiển thị ảnh đại diện xe trên Zalo/Facebook và xếp hạng cao.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Overview Cards & Score */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Điểm số SEO */}
        <div className="p-5 rounded-2xl bg-[#0c1220] border border-white/[0.08] shadow-lg flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 font-medium block">Điểm Sức Khỏe SEO</span>
            <div className="flex items-baseline gap-1 mt-1">
              <span className={`text-3xl font-black ${
                report.score >= 90 ? 'text-emerald-400' : report.score >= 70 ? 'text-amber-400' : 'text-rose-400'
              }`}>
                {report.score}
              </span>
              <span className="text-xs text-slate-500 font-bold">/100</span>
            </div>
            <span className="text-[11px] text-slate-400 mt-1 block">
              Đã kiểm tra {report.totalChecks} chỉ số
            </span>
          </div>
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border ${
            report.score >= 90 
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
              : report.score >= 70
              ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
          }`}>
            <Globe className="w-7 h-7" />
          </div>
        </div>

        {/* Đạt chuẩn */}
        <div className="p-5 rounded-2xl bg-[#0c1220] border border-white/[0.08] shadow-lg flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 font-medium block">Đạt Chuẩn Hoàn Toàn</span>
            <div className="text-3xl font-black text-emerald-400 mt-1">
              {report.passedCount}
            </div>
            <span className="text-[11px] text-slate-500 mt-1 block">
              Hiển thị tốt trên công cụ tìm kiếm
            </span>
          </div>
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
            <CheckCircle2 className="w-7 h-7" />
          </div>
        </div>

        {/* Cần tối ưu */}
        <div className="p-5 rounded-2xl bg-[#0c1220] border border-white/[0.08] shadow-lg flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 font-medium block">Cần Tối Ưu Thêm</span>
            <div className="text-3xl font-black text-amber-400 mt-1">
              {report.warningCount}
            </div>
            <span className="text-[11px] text-slate-500 mt-1 block">
              Có thể cải thiện thêm độ dài/từ khóa
            </span>
          </div>
          <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center">
            <AlertTriangle className="w-7 h-7" />
          </div>
        </div>

        {/* Lỗi thiếu bắt buộc */}
        <div className="p-5 rounded-2xl bg-[#0c1220] border border-white/[0.08] shadow-lg flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 font-medium block">Trường Còn Thiếu</span>
            <div className={`text-3xl font-black mt-1 ${report.errorCount > 0 ? 'text-rose-400' : 'text-slate-400'}`}>
              {report.errorCount}
            </div>
            <span className="text-[11px] text-slate-500 mt-1 block">
              {report.errorCount > 0 ? 'Cần bổ sung ngay lập tức' : 'Không có lỗi nghiêm trọng'}
            </span>
          </div>
          <div className={`w-14 h-14 rounded-2xl border flex items-center justify-center ${
            report.errorCount > 0 
              ? 'bg-rose-500/10 border-rose-500/30 text-rose-400 animate-pulse'
              : 'bg-white/[0.04] border-white/[0.08] text-slate-500'
          }`}>
            <AlertCircle className="w-7 h-7" />
          </div>
        </div>
      </div>

      {/* Thanh Điều Khiển & Bộ Lọc */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-2xl bg-[#090d16] border border-white/[0.08]">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              filter === 'all'
                ? 'bg-amber-400 text-slate-950 shadow-md'
                : 'bg-white/[0.04] text-slate-300 hover:text-white border border-white/[0.06]'
            }`}
          >
            Tất cả ({report.totalChecks})
          </button>

          <button
            type="button"
            onClick={() => setFilter('issues')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              filter === 'issues'
                ? 'bg-rose-500 text-white shadow-md'
                : 'bg-white/[0.04] text-slate-300 hover:text-white border border-white/[0.06]'
            }`}
          >
            <AlertCircle className="w-3.5 h-3.5" />
            <span>Cần chú ý ({report.errorCount + report.warningCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setFilter('meta')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              filter === 'meta'
                ? 'bg-amber-400 text-slate-950 shadow-md'
                : 'bg-white/[0.04] text-slate-300 hover:text-white border border-white/[0.06]'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Meta Tags</span>
          </button>

          <button
            type="button"
            onClick={() => setFilter('social')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              filter === 'social'
                ? 'bg-amber-400 text-slate-950 shadow-md'
                : 'bg-white/[0.04] text-slate-300 hover:text-white border border-white/[0.06]'
            }`}
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Zalo / Facebook</span>
          </button>

          <button
            type="button"
            onClick={() => setFilter('schema')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              filter === 'schema'
                ? 'bg-amber-400 text-slate-950 shadow-md'
                : 'bg-white/[0.04] text-slate-300 hover:text-white border border-white/[0.06]'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>Schema JSON-LD</span>
          </button>

          <button
            type="button"
            onClick={() => setFilter('business')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              filter === 'business'
                ? 'bg-amber-400 text-slate-950 shadow-md'
                : 'bg-white/[0.04] text-slate-300 hover:text-white border border-white/[0.06]'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>Thông Tin Nhà Xe</span>
          </button>
        </div>

        <div className="flex items-center gap-3 self-end sm:self-auto">
          <span className="text-[11px] text-slate-400">
            Cập nhật: <strong className="text-white">{report.timestamp}</strong>
          </span>
          <button
            type="button"
            onClick={handleScan}
            disabled={isScanning}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 border border-slate-700 text-xs font-bold transition-all cursor-pointer disabled:opacity-50"
            title="Quét lại toàn bộ các thẻ SEO"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isScanning ? 'animate-spin' : ''}`} />
            <span>{isScanning ? 'Đang kiểm tra...' : 'Quét Lại Ngay'}</span>
          </button>
        </div>
      </div>

      {/* Preview Thực Tế: Google SERP & Zalo Share Card */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Preview Google Search Snippet */}
        <div className="p-5 rounded-2xl bg-[#0c1220] border border-white/[0.08] shadow-xl">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-white/[0.06]">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-sky-400" />
              <span className="text-xs font-black uppercase tracking-wider text-slate-200">
                Mô Phỏng Kết Quả Tìm Kiếm Google
              </span>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-sky-500/10 text-sky-300 border border-sky-500/20">
              Google SERP Preview
            </span>
          </div>

          <div className="p-4 rounded-xl bg-[#1f232b] border border-white/[0.06] space-y-1.5 text-left font-sans">
            <div className="flex items-center gap-2 text-xs text-[#dadce0]">
              <div className="w-4 h-4 rounded-full bg-amber-400/20 text-amber-400 flex items-center justify-center text-[9px] font-bold">
                HM
              </div>
              <span className="text-xs text-[#bdc1c6] truncate">nhaxehongmanh.vercel.app</span>
              <span className="text-xs text-[#9aa0a6]">› dat-ve-xe</span>
            </div>
            <h5 className="text-[#8ab4f8] text-base sm:text-lg font-normal hover:underline cursor-pointer leading-snug">
              {titleItem?.currentValue || 'Nhà Xe Hồng Mạnh – Đặt Vé Xe Limousine Gia Lai ⇄ Bình Định'}
            </h5>
            <p className="text-xs sm:text-sm text-[#bdc1c6] leading-relaxed line-clamp-2">
              {descItem?.currentValue || 'Chuyên tuyến Limousine VIP Gia Lai ⇄ Bình Định. Đón trả tận nơi, gửi hàng hỏa tốc trong ngày. Hotline: 098.152.4444.'}
            </p>
          </div>
        </div>

        {/* Preview Zalo / Facebook Share Thumbnail */}
        <div className="p-5 rounded-2xl bg-[#0c1220] border border-white/[0.08] shadow-xl">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-white/[0.06]">
            <div className="flex items-center gap-2">
              <Share2 className="w-4 h-4 text-blue-400" />
              <span className="text-xs font-black uppercase tracking-wider text-slate-200">
                Mô Phỏng Khi Gửi Link Qua Zalo / Facebook
              </span>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-500/10 text-blue-300 border border-blue-500/20">
              Open Graph Preview
            </span>
          </div>

          <div className="rounded-xl bg-[#141b2b] border border-white/[0.08] overflow-hidden text-left">
            <div className="h-32 sm:h-36 bg-[#080d1a] relative flex items-center justify-center border-b border-white/[0.08]">
              <div className="text-center p-4">
                <div className="text-amber-400 text-sm font-black tracking-wider uppercase font-display">
                  HỒNG MẠNH LIMOUSINE
                </div>
                <div className="text-slate-400 text-xs mt-0.5">
                  Tuyến Gia Lai ⇄ Bình Định • Biển số 81H-037.61
                </div>
                <div className="inline-block mt-2 px-2.5 py-1 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black">
                  Khoang Thương Gia 9 Ghế VIP
                </div>
              </div>
            </div>
            <div className="p-3.5 space-y-1">
              <div className="text-[10px] uppercase font-bold text-slate-400">NHAXEHONGMANH.VERCEL.APP</div>
              <div className="text-xs sm:text-sm font-bold text-white line-clamp-1">
                {titleItem?.currentValue || 'Nhà Xe Hồng Mạnh – Đặt Vé Xe Limousine Gia Lai ⇄ Bình Định'}
              </div>
              <div className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                {descItem?.currentValue || 'Nhận đón trả khách tận nhà dọc Quốc Lộ 19. Đặt vé trực tuyến nhanh chóng.'}
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Chi Tiết Từng Mục Kiểm Tra SEO */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm sm:text-base font-black text-white flex items-center gap-2">
            <span>Báo Cáo Chi Tiết Trạng Thái Meta Tags & SEO</span>
            <span className="text-xs text-slate-400 font-normal">
              (Hiển thị {filteredItems.length} mục)
            </span>
          </h3>

          {onNavigateToSettings && (
            <button
              type="button"
              onClick={onNavigateToSettings}
              className="text-xs text-amber-400 hover:text-amber-300 font-bold flex items-center gap-1 cursor-pointer"
            >
              <span>Đi đến Cài Đặt Nhà Xe</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className={`p-4 sm:p-5 rounded-2xl border transition-all ${
                item.status === 'error'
                  ? 'bg-rose-950/20 border-rose-500/30'
                  : item.status === 'warning'
                  ? 'bg-amber-950/20 border-amber-500/30'
                  : 'bg-[#0c1220] border-white/[0.08] hover:border-white/[0.14]'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 mb-2 border-b border-white/[0.06]">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs text-amber-400/90 font-bold bg-white/[0.04] px-2 py-0.5 rounded border border-white/[0.08]">
                    {item.target}
                  </span>
                  <h4 className="text-sm font-bold text-white">{item.name}</h4>
                  {item.isRequired && (
                    <span className="text-[10px] font-bold text-rose-400 bg-rose-500/10 px-1.5 py-0.5 rounded">
                      Bắt buộc
                    </span>
                  )}
                </div>

                <div>{getStatusBadge(item.status)}</div>
              </div>

              {/* Thông điệp đánh giá */}
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-2">
                {item.message}
              </p>

              {/* Giá trị thực tế đang có */}
              {item.currentValue && (
                <div className="p-2.5 rounded-xl bg-[#080c16] border border-white/[0.06] text-xs font-mono text-slate-300 flex items-center justify-between gap-2 my-2 overflow-x-auto">
                  <span className="truncate">{item.currentValue}</span>
                  <button
                    type="button"
                    onClick={() => handleCopy(item.id, item.currentValue!)}
                    className="p-1 rounded text-slate-400 hover:text-white transition-colors shrink-0 cursor-pointer"
                    title="Sao chép giá trị này"
                  >
                    {copiedId === item.id ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              )}

              {/* Khuyến nghị xử lý nếu có */}
              {item.recommendation && (
                <div className="flex items-start gap-2 text-xs text-amber-300/90 bg-amber-500/10 p-2.5 rounded-xl border border-amber-500/20 mt-2">
                  <Sparkles className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <strong>Khuyến nghị tối ưu: </strong>
                    <span>{item.recommendation}</span>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
