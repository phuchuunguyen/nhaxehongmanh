import { CompanyConfig } from '../types';
import { configService } from './configService';

export interface SeoAuditItem {
  id: string;
  category: 'meta' | 'opengraph' | 'twitter' | 'structured_data' | 'business_seo';
  name: string;
  target: string;
  status: 'passed' | 'warning' | 'error';
  currentValue: string | null;
  message: string;
  recommendation?: string;
  isRequired: boolean;
}

export interface SeoAuditReport {
  score: number; // 0 - 100
  totalChecks: number;
  passedCount: number;
  warningCount: number;
  errorCount: number;
  timestamp: string;
  items: SeoAuditItem[];
  missingRequiredCount: number;
}

export const seoAuditService = {
  runAudit(config?: CompanyConfig): SeoAuditReport {
    const currentConfig = config || configService.getConfig();
    const items: SeoAuditItem[] = [];

    // Helper: find meta content
    const getMeta = (selector: string): string | null => {
      if (typeof document === 'undefined') return null;
      const el = document.querySelector(selector);
      if (!el) return null;
      return el.getAttribute('content') || el.getAttribute('href') || null;
    };

    // --- 1. CORE HTML HEAD META TAGS ---
    // Title
    const docTitle = typeof document !== 'undefined' ? document.title : '';
    if (!docTitle) {
      items.push({
        id: 'title',
        category: 'meta',
        name: 'Thẻ tiêu đề trang (<title>)',
        target: '<title>',
        status: 'error',
        currentValue: null,
        message: 'Trang chưa có thẻ <title> hoặc nội dung đang rỗng.',
        recommendation: 'Thêm thẻ <title> chứa tên nhà xe, tuyến đường chính (Gia Lai - Bình Định) và Hotline (50-65 ký tự).',
        isRequired: true,
      });
    } else if (docTitle.length < 30) {
      items.push({
        id: 'title',
        category: 'meta',
        name: 'Thẻ tiêu đề trang (<title>)',
        target: '<title>',
        status: 'warning',
        currentValue: docTitle,
        message: `Tiêu đề quá ngắn (${docTitle.length} ký tự). Google khuyến nghị từ 45-65 ký tự để tăng CTR.`,
        recommendation: 'Mở rộng tiêu đề bằng cách thêm tuyến đón trả và số hotline.',
        isRequired: true,
      });
    } else {
      items.push({
        id: 'title',
        category: 'meta',
        name: 'Thẻ tiêu đề trang (<title>)',
        target: '<title>',
        status: 'passed',
        currentValue: docTitle,
        message: `Đạt chuẩn độ dài (${docTitle.length} ký tự) và chứa từ khóa nhận diện.`,
        isRequired: true,
      });
    }

    // Meta Description
    const metaDesc = getMeta('meta[name="description"]');
    if (!metaDesc) {
      items.push({
        id: 'meta-description',
        category: 'meta',
        name: 'Thẻ mô tả trang (Meta Description)',
        target: 'meta[name="description"]',
        status: 'error',
        currentValue: null,
        message: 'Thiếu thẻ mô tả meta description! Đoạn trích tìm kiếm Google sẽ hiển thị ngẫu nhiên.',
        recommendation: 'Cấu hình thẻ meta description từ 130 - 160 ký tự nêu bật tiện ích đón trả và giờ khởi hành.',
        isRequired: true,
      });
    } else if (metaDesc.length < 80) {
      items.push({
        id: 'meta-description',
        category: 'meta',
        name: 'Thẻ mô tả trang (Meta Description)',
        target: 'meta[name="description"]',
        status: 'warning',
        currentValue: metaDesc,
        message: `Độ dài mô tả hơi ngắn (${metaDesc.length} ký tự). Khuyến nghị từ 120-160 ký tự.`,
        recommendation: 'Bổ sung thêm thông tin lộ trình qua QL19 và các huyện đón trả (Ia Grai, Pleiku, Phù Cát, Bồng Sơn).',
        isRequired: true,
      });
    } else {
      items.push({
        id: 'meta-description',
        category: 'meta',
        name: 'Thẻ mô tả trang (Meta Description)',
        target: 'meta[name="description"]',
        status: 'passed',
        currentValue: metaDesc,
        message: `Mô tả chuẩn SEO (${metaDesc.length} ký tự) hiển thị tốt trên Google SERP.`,
        isRequired: true,
      });
    }

    // Meta Keywords (Local SEO)
    const metaKeywords = getMeta('meta[name="keywords"]');
    if (!metaKeywords) {
      items.push({
        id: 'meta-keywords',
        category: 'meta',
        name: 'Từ khóa SEO Địa phương (Meta Keywords)',
        target: 'meta[name="keywords"]',
        status: 'warning',
        currentValue: null,
        message: 'Chưa có thẻ từ khóa meta keywords.',
        recommendation: 'Bổ sung từ khóa: xe limousine gia lai bình định, xe hồng mạnh, biển số 81H-037.61...',
        isRequired: false,
      });
    } else {
      items.push({
        id: 'meta-keywords',
        category: 'meta',
        name: 'Từ khóa SEO Địa phương (Meta Keywords)',
        target: 'meta[name="keywords"]',
        status: 'passed',
        currentValue: metaKeywords,
        message: `Đã cấu hình danh sách từ khóa tìm kiếm địa phương.`,
        isRequired: false,
      });
    }

    // Canonical Link
    const canonical = getMeta('link[rel="canonical"]');
    if (!canonical) {
      items.push({
        id: 'canonical',
        category: 'meta',
        name: 'Thẻ URL Chuẩn (Canonical URL)',
        target: 'link[rel="canonical"]',
        status: 'error',
        currentValue: null,
        message: 'Thiếu thẻ canonical URL. Có thể dẫn đến trùng lặp nội dung khi chia sẻ link.',
        recommendation: 'Thêm <link rel="canonical" href="https://nhaxehongmanh.vercel.app/" />.',
        isRequired: true,
      });
    } else {
      items.push({
        id: 'canonical',
        category: 'meta',
        name: 'Thẻ URL Chuẩn (Canonical URL)',
        target: 'link[rel="canonical"]',
        status: 'passed',
        currentValue: canonical,
        message: 'URL chuẩn được khai báo chính xác.',
        isRequired: true,
      });
    }

    // Meta Robots
    const robots = getMeta('meta[name="robots"]');
    if (!robots) {
      items.push({
        id: 'meta-robots',
        category: 'meta',
        name: 'Chỉ thị thu thập dữ liệu (Robots)',
        target: 'meta[name="robots"]',
        status: 'warning',
        currentValue: null,
        message: 'Chưa khai báo thẻ robots chỉ định Google Bot thu thập dữ liệu.',
        recommendation: 'Thêm content="index, follow, max-image-preview:large".',
        isRequired: false,
      });
    } else {
      items.push({
        id: 'meta-robots',
        category: 'meta',
        name: 'Chỉ thị thu thập dữ liệu (Robots)',
        target: 'meta[name="robots"]',
        status: 'passed',
        currentValue: robots,
        message: `Chỉ thị: ${robots}`,
        isRequired: false,
      });
    }

    // Viewport
    const viewport = getMeta('meta[name="viewport"]');
    if (!viewport) {
      items.push({
        id: 'viewport',
        category: 'meta',
        name: 'Thẻ Viewport (Mobile Friendly)',
        target: 'meta[name="viewport"]',
        status: 'error',
        currentValue: null,
        message: 'Thiếu thẻ Viewport, Google Mobile First Index sẽ phạt giao diện.',
        recommendation: 'Khai báo viewport: width=device-width, initial-scale=1.0.',
        isRequired: true,
      });
    } else {
      items.push({
        id: 'viewport',
        category: 'meta',
        name: 'Thẻ Viewport (Mobile Friendly)',
        target: 'meta[name="viewport"]',
        status: 'passed',
        currentValue: viewport,
        message: 'Giao diện tối ưu thân thiện với thiết bị di động.',
        isRequired: true,
      });
    }

    // --- 2. OPEN GRAPH (FACEBOOK, ZALO SHARING) ---
    const ogTitle = getMeta('meta[property="og:title"]');
    const ogDesc = getMeta('meta[property="og:description"]');
    const ogImage = getMeta('meta[property="og:image"]');
    const ogUrl = getMeta('meta[property="og:url"]');

    if (!ogTitle || !ogDesc || !ogImage) {
      items.push({
        id: 'og-tags',
        category: 'opengraph',
        name: 'Thẻ chia sẻ Zalo / Facebook (Open Graph)',
        target: 'og:title, og:desc, og:image',
        status: 'error',
        currentValue: `Title: ${ogTitle ? '✓' : '✗'} | Desc: ${ogDesc ? '✓' : '✗'} | Image: ${ogImage ? '✓' : '✗'}`,
        message: 'Thiếu các thẻ Open Graph bắt buộc. Tin nhắn chia sẻ qua Zalo/Facebook sẽ không hiện ảnh thumbnail và mô tả.',
        recommendation: 'Đảm bảo có đủ og:title, og:description, và og:image.',
        isRequired: true,
      });
    } else {
      items.push({
        id: 'og-tags',
        category: 'opengraph',
        name: 'Thẻ chia sẻ Zalo / Facebook (Open Graph)',
        target: 'og:title, og:description, og:image, og:url',
        status: 'passed',
        currentValue: ogImage,
        message: 'Hiển thị thẻ preview Zalo/Facebook hoàn hảo với hình ảnh đại diện xe.',
        isRequired: true,
      });
    }

    // --- 3. TWITTER CARD ---
    const twitterCard = getMeta('meta[name="twitter:card"]');
    const twitterImage = getMeta('meta[name="twitter:image"]');
    if (!twitterCard || !twitterImage) {
      items.push({
        id: 'twitter-card',
        category: 'twitter',
        name: 'Thẻ xem trước Twitter/X Card',
        target: 'twitter:card, twitter:image',
        status: 'warning',
        currentValue: twitterCard,
        message: 'Chưa cấu hình đầy đủ thẻ chia sẻ mạng xã hội Twitter/X.',
        recommendation: 'Cấu hình twitter:card="summary_large_image".',
        isRequired: false,
      });
    } else {
      items.push({
        id: 'twitter-card',
        category: 'twitter',
        name: 'Thẻ xem trước Twitter/X Card',
        target: 'twitter:card',
        status: 'passed',
        currentValue: twitterCard,
        message: 'Thẻ xem trước Twitter Card kích thước lớn hoạt động tốt.',
        isRequired: false,
      });
    }

    // --- 4. STRUCTURED DATA (JSON-LD SCHEMA MARKUP) ---
    let hasJsonLd = false;
    let schemaTypes: string[] = [];
    if (typeof document !== 'undefined') {
      const scripts = document.querySelectorAll('script[type="application/ld+json"]');
      scripts.forEach((s) => {
        try {
          const parsed = JSON.parse(s.textContent || '{}');
          if (Array.isArray(parsed)) {
            parsed.forEach((p) => {
              if (p['@type']) schemaTypes.push(String(p['@type']));
            });
          } else if (parsed['@type']) {
            schemaTypes.push(String(parsed['@type']));
          }
          hasJsonLd = true;
        } catch {
          // ignore
        }
      });
    }

    if (!hasJsonLd) {
      items.push({
        id: 'schema-jsonld',
        category: 'structured_data',
        name: 'Dữ liệu có cấu trúc Schema.org (JSON-LD)',
        target: 'script[type="application/ld+json"]',
        status: 'error',
        currentValue: null,
        message: 'Không tìm thấy mã JSON-LD Schema. Google khó nhận diện đây là doanh nghiệp vận tải hành khách.',
        recommendation: 'Thêm Schema LocalBusiness, AutoRental hoặc TravelAgency với số điện thoại và địa chỉ bến.',
        isRequired: true,
      });
    } else {
      items.push({
        id: 'schema-jsonld',
        category: 'structured_data',
        name: 'Dữ liệu có cấu trúc Schema.org (JSON-LD)',
        target: 'script[type="application/ld+json"]',
        status: 'passed',
        currentValue: schemaTypes.join(', '),
        message: `Đã tích hợp Schema dữ liệu có cấu trúc: ${schemaTypes.join(', ')}`,
        isRequired: true,
      });
    }

    // --- 5. BUSINESS LOCAL SEO FIELDS (FROM CONFIG) ---
    // Brand Name
    if (!currentConfig.brandName || currentConfig.brandName.trim().length === 0) {
      items.push({
        id: 'cfg-brand',
        category: 'business_seo',
        name: 'Tên thương hiệu nhà xe',
        target: 'config.brandName',
        status: 'error',
        currentValue: null,
        message: 'Tên nhà xe đang bị để trống trong Cài Đặt.',
        recommendation: 'Vào tab "Cài Đặt Toàn Diện" và nhập tên nhà xe (ví dụ: Hồng Mạnh).',
        isRequired: true,
      });
    } else {
      items.push({
        id: 'cfg-brand',
        category: 'business_seo',
        name: 'Tên thương hiệu nhà xe',
        target: 'config.brandName',
        status: 'passed',
        currentValue: currentConfig.brandName,
        message: `Tên nhà xe: ${currentConfig.brandName}`,
        isRequired: true,
      });
    }

    // Primary Hotline
    const cleanHotline = (currentConfig.hotline1 || '').replace(/[^0-9]/g, '');
    if (!cleanHotline || cleanHotline.length < 9) {
      items.push({
        id: 'cfg-hotline',
        category: 'business_seo',
        name: 'Số Hotline đặt vé chính',
        target: 'config.hotline1',
        status: 'error',
        currentValue: currentConfig.hotline1,
        message: 'Hotline đặt vé chính chưa được thiết lập hoặc chưa đúng định dạng số điện thoại.',
        recommendation: 'Cập nhật hotline hợp lệ (ví dụ: 098.152.4444) để khách hàng và Google liên hệ.',
        isRequired: true,
      });
    } else {
      items.push({
        id: 'cfg-hotline',
        category: 'business_seo',
        name: 'Số Hotline đặt vé chính',
        target: 'config.hotline1',
        status: 'passed',
        currentValue: currentConfig.hotline1,
        message: `Hotline: ${currentConfig.hotline1}`,
        isRequired: true,
      });
    }

    // License Plate (Biển số xe tìm kiếm địa phương)
    if (!currentConfig.licensePlate || !currentConfig.licensePlate.includes('81')) {
      items.push({
        id: 'cfg-plate',
        category: 'business_seo',
        name: 'Biển số xe kiểm định (Local SEO)',
        target: 'config.licensePlate',
        status: 'warning',
        currentValue: currentConfig.licensePlate,
        message: 'Biển số xe chưa ghi rõ mã tỉnh Gia Lai (81H). Khách tìm kiếm theo biển số xe sẽ khó nhận diện.',
        recommendation: 'Cập nhật đúng biển số xe: 81H-037.61.',
        isRequired: false,
      });
    } else {
      items.push({
        id: 'cfg-plate',
        category: 'business_seo',
        name: 'Biển số xe kiểm định (Local SEO)',
        target: 'config.licensePlate',
        status: 'passed',
        currentValue: currentConfig.licensePlate,
        message: `Biển kiểm soát: ${currentConfig.licensePlate}`,
        isRequired: false,
      });
    }

    // Departure Times (Giờ xuất bến)
    if (!currentConfig.morningDepartureTime || !currentConfig.returnDepartureTime) {
      items.push({
        id: 'cfg-times',
        category: 'business_seo',
        name: 'Khung giờ xuất bến cố định',
        target: 'config.morningDepartureTime, config.returnDepartureTime',
        status: 'warning',
        currentValue: `${currentConfig.morningDepartureTime} / ${currentConfig.returnDepartureTime}`,
        message: 'Chưa cấu hình đầy đủ giờ xuất bến 2 chiều (Sáng Gia Lai / Chiều Bình Định).',
        recommendation: 'Điền giờ xuất bến rõ ràng để hành khách tìm kiếm lịch trình chính xác.',
        isRequired: false,
      });
    } else {
      items.push({
        id: 'cfg-times',
        category: 'business_seo',
        name: 'Khung giờ xuất bến cố định',
        target: 'config.morningDepartureTime, config.returnDepartureTime',
        status: 'passed',
        currentValue: `Đi: ${currentConfig.morningDepartureTime} • Về: ${currentConfig.returnDepartureTime}`,
        message: 'Lịch trình xuất bến minh bạch, hỗ trợ hiển thị đoạn trích Google.',
        isRequired: false,
      });
    }

    // Station Addresses (Địa chỉ bến bãi đón trả)
    if (!currentConfig.stationGiaLaiAddress || !currentConfig.stationBinhDinhAddress) {
      items.push({
        id: 'cfg-address',
        category: 'business_seo',
        name: 'Địa chỉ bến bãi 2 đầu Gia Lai & Bình Định',
        target: 'config.stationGiaLaiAddress, config.stationBinhDinhAddress',
        status: 'warning',
        currentValue: null,
        message: 'Chưa cấu hình đủ địa chỉ văn phòng/bến đón trả ở cả 2 tỉnh.',
        recommendation: 'Bổ sung địa chỉ cụ thể để tối ưu kết quả tìm kiếm Google Maps (Local SEO).',
        isRequired: false,
      });
    } else {
      items.push({
        id: 'cfg-address',
        category: 'business_seo',
        name: 'Địa chỉ bến bãi 2 đầu Gia Lai & Bình Định',
        target: 'config.stationGiaLaiAddress, config.stationBinhDinhAddress',
        status: 'passed',
        currentValue: `GL: ${currentConfig.stationGiaLaiAddress} | BĐ: ${currentConfig.stationBinhDinhAddress}`,
        message: 'Địa chỉ đón trả 2 đầu rõ ràng, chuẩn Google Maps Local SEO.',
        isRequired: false,
      });
    }

    // Calculate score
    const totalChecks = items.length;
    const passedCount = items.filter((i) => i.status === 'passed').length;
    const warningCount = items.filter((i) => i.status === 'warning').length;
    const errorCount = items.filter((i) => i.status === 'error').length;
    const missingRequiredCount = items.filter((i) => i.isRequired && i.status === 'error').length;

    // Weight: passed = 1, warning = 0.5, error = 0
    const rawScore = (passedCount * 1 + warningCount * 0.5) / totalChecks;
    const score = Math.round(rawScore * 100);

    return {
      score,
      totalChecks,
      passedCount,
      warningCount,
      errorCount,
      timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      items,
      missingRequiredCount,
    };
  },
};
