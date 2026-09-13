import React, { useState, useEffect } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Globe, ArrowRight } from 'lucide-react';
import { seoAuditService, SeoAuditReport } from '../../services/seoAuditService';
import { configService } from '../../services/configService';

interface AdminSeoAlertBarProps {
  onOpenSeoTab: () => void;
}

export const AdminSeoAlertBar: React.FC<AdminSeoAlertBarProps> = ({ onOpenSeoTab }) => {
  const [report, setReport] = useState<SeoAuditReport>(() => seoAuditService.runAudit());

  useEffect(() => {
    const unsub = configService.subscribe(() => {
      setReport(seoAuditService.runAudit());
    });
    return () => unsub();
  }, []);

  // Nếu điểm 100% và không có lỗi hay cảnh báo, hiển thị thanh nhỏ gọn màu xanh ngọc
  if (report.errorCount === 0 && report.warningCount === 0) {
    return (
      <div className="px-4 py-2.5 rounded-2xl bg-emerald-950/30 border border-emerald-500/25 flex items-center justify-between gap-3 text-xs text-emerald-300">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>
            <strong>SEO & Meta Tags:</strong> Tất cả các thẻ tìm kiếm Google và chia sẻ Zalo/Facebook đều đạt chuẩn 100% ({report.passedCount}/{report.totalChecks} chỉ số).
          </span>
        </div>
        <button
          type="button"
          onClick={onOpenSeoTab}
          className="text-[11px] font-bold text-emerald-400 hover:text-emerald-300 underline flex items-center gap-1 shrink-0 cursor-pointer"
        >
          <span>Xem chi tiết</span>
          <ArrowRight className="w-3 h-3" />
        </button>
      </div>
    );
  }

  // Nếu có lỗi thiếu trường bắt buộc
  if (report.errorCount > 0) {
    return (
      <div className="px-4 py-3 rounded-2xl bg-rose-950/40 border border-rose-500/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-rose-200 animate-in fade-in shadow-lg">
        <div className="flex items-center gap-2.5">
          <div className="w-6 h-6 rounded-lg bg-rose-500/20 text-rose-400 flex items-center justify-center shrink-0">
            <AlertCircle className="w-4 h-4 animate-pulse" />
          </div>
          <div>
            <span className="font-bold text-white">CẢNH BÁO SEO: </span>
            <span>
              Phát hiện <strong>{report.errorCount}</strong> trường Meta Tag / SEO bắt buộc còn thiếu! Website có thể bị giảm thứ hạng Google hoặc lỗi ảnh khi gửi qua Zalo.
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenSeoTab}
          className="px-3 py-1.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-black text-xs flex items-center gap-1.5 transition-all shadow-md shrink-0 cursor-pointer"
        >
          <span>Khắc phục ngay</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  // Nếu chỉ có cảnh báo cần tối ưu
  return (
    <div className="px-4 py-2.5 rounded-2xl bg-amber-950/30 border border-amber-500/30 flex items-center justify-between gap-3 text-xs text-amber-200">
      <div className="flex items-center gap-2">
        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
        <span>
          <strong>SEO Khuyến nghị:</strong> Có {report.warningCount} trường có thể tối ưu thêm (Điểm hiện tại: {report.score}/100).
        </span>
      </div>
      <button
        type="button"
        onClick={onOpenSeoTab}
        className="text-[11px] font-bold text-amber-400 hover:text-amber-300 underline flex items-center gap-1 shrink-0 cursor-pointer"
      >
        <span>Kiểm tra & Tối ưu</span>
        <ArrowRight className="w-3 h-3" />
      </button>
    </div>
  );
};
