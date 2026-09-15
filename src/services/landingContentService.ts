/**
 * Landing Page Content Service - Quản lý toàn bộ nội dung, trạng thái bật/tắt,
 * thêm, sửa, xóa mọi phần tử trên Landing Page
 */

import {
  LandingContent,
  SectionVisibility,
  LandingHeroContent,
  LandingFeatureItem,
  LandingCargoRate,
  LandingAboutContent,
  LandingReviewItem,
  HeroExperienceItem,
  HeroVehicleStat,
} from '../types';
import {
  isSupabaseConfigured,
  saveAppConfigToSupabase,
  fetchAppConfigFromSupabase,
} from '../lib/supabase';

export const DEFAULT_HERO_EXPERIENCE: HeroExperienceItem[] = [
  {
    id: 'front',
    tabLabel: 'Ngoại thất',
    title: 'JAC Sunray VIP 2025 81H-037.61',
    tag: 'Ngoại thất đời mới 2025',
    url: '/images/xe-hong-manh-dau-81H03761.svg',
  },
  {
    id: 'ceiling',
    tabLabel: 'Trần LED 3D',
    title: 'Trần LED Ánh Sao La Bàn 3D',
    tag: 'Ánh sáng dịu êm thư giãn',
    url: '/images/tran-xe-led-la-ban-3d.svg',
  },
  {
    id: 'interior',
    tabLabel: 'Ghế VIP',
    title: 'Khoang Ghế Da VIP Êm Ái',
    tag: 'Ngả lưng thoải mái, sạc điện thoại',
    url: '/images/khoang-ghe-vip-sunray.svg',
  },
  {
    id: 'map',
    tabLabel: 'Lộ trình',
    title: 'Cung Đường QL19 Gia Lai ⇄ Bình Định',
    tag: 'Qua Pleiku, Đak Pơ, An Khê, Phù Cát',
    url: '/images/ban-do-quoc-lo-19.svg',
  },
];

export const DEFAULT_VEHICLE_STATS: HeroVehicleStat[] = [
  { label: 'Dòng xe', value: 'JAC Sunray VIP', highlight: false },
  { label: 'Thời gian chạy', value: '~3h30 - 3h45', highlight: true },
  { label: 'Cự ly', value: '~190 km (QL19)', highlight: false },
];

export const DEFAULT_LANDING_CONTENT: LandingContent = {
  visibility: {
    hero: true,
    schedule: true,
    cargo: true,
    features: true,
    maps: true,
    gallery: true,
    about: true,
    testimonials: true,
    floatingActions: true,
  },
  hero: {
    badgeText: 'Xe Limousine VIP Tuyến Cố Định Hàng Ngày',
    mainHeading: 'HÀNH TRÌNH ĐẲNG CẤP GIA LAI ⇄ BÌNH ĐỊNH',
    subHeading: 'Đón trả tận nhà tại Ia Grai, Pleiku, Phù Cát, Bồng Sơn, Phù Mỹ, Hoài Ân. Dòng xe Jac Sunray đời mới 2025 biển số 81H-037.61 trần ánh sao la bàn 3D.',
    highlightTags: [
      'Đón trả tận nhà chu đáo',
      'Không bắt khách dọc đường',
      'Nước suối, khăn lạnh miễn phí',
      'Bác tài thâm niên, an toàn 100%',
    ],
    experienceTitle: 'Trải nghiệm thực tế xe 81H-037.61',
    experienceShowcase: DEFAULT_HERO_EXPERIENCE,
    vehicleStats: DEFAULT_VEHICLE_STATS,
  },
  features: [
    {
      id: 'feat-1',
      title: 'Khoang Ghế Da VIP Ngả Lưng',
      desc: 'Đệm mút cao cấp bọc da êm ái, khoảng cách để chân rộng rãi, góc ngả lưng thư giãn giúp xua tan mệt mỏi suốt chặng đường.',
      tag: 'Chuẩn Thương Gia',
      iconType: 'armchair',
    },
    {
      id: 'feat-2',
      title: 'Trần LED Ánh Sao La Bàn 3D',
      desc: 'Hệ thống đèn trần bầu trời sao la bàn 3D đổi màu nghệ thuật, tạo không gian sang trọng, êm dịu và độc nhất vô nhị.',
      tag: 'Độc Quyền 81H',
      iconType: 'tv',
    },
    {
      id: 'feat-3',
      title: 'Cam Kết Đúng Giờ 100%',
      desc: 'Xuất bến đúng 05h00 sáng tại Gia Lai và 10h00 sáng tại Hoài Ân. Tuyệt đối không bắt khách dọc đường, không vòng vo câu giờ.',
      tag: 'Đúng Giờ Tuyệt Đối',
      iconType: 'clock',
    },
    {
      id: 'feat-4',
      title: 'Đưa Đón Tận Nơi Chu Đáo',
      desc: 'Đón trả tận nhà tại Ia Grai, TP. Pleiku, dọc Quốc Lộ 19, Bồng Sơn, Phù Mỹ, Hoài Ân và sảnh đưa đón sân bay Phù Cát.',
      tag: 'Tận Tâm Tận Nhà',
      iconType: 'mapPin',
    },
    {
      id: 'feat-5',
      title: 'Wifi 5G & Cổng Sạc Riêng Từng Ghế',
      desc: 'Trang bị cổng sạc điện thoại USB/Type-C đa năng tại từng vị trí ngồi cùng kết nối Internet tốc độ cao để quý khách làm việc, giải trí.',
      tag: 'Tiện Ích Công Nghệ',
      iconType: 'wifi',
    },
    {
      id: 'feat-6',
      title: 'Nước Uống & Trạm Nghỉ Ẩm Thực',
      desc: 'Phục vụ nước khoáng tinh khiết, khăn lạnh thơm mát miễn phí. Dừng chân tại trạm nhà sàn Tây Nguyên thưởng thức gà nướng cơm lam.',
      tag: 'Trọn Vẹn Chu Đáo',
      iconType: 'coffee',
    },
  ],
  cargoRates: [
    {
      id: 'cargo-1',
      type: 'Tài liệu, Giấy tờ, Hồ sơ hỏa tốc',
      time: 'Giao trong 3 - 4 tiếng',
      price: 'Linh hoạt theo kiện',
      desc: 'Bảo quản chống thấm nước, phong bì niêm phong giao tận tay người nhận.',
      highlight: 'Hỏa Tốc',
    },
    {
      id: 'cargo-2',
      type: 'Bưu phẩm, Quà biếu, Hàng nhẹ (< 10kg)',
      time: 'Nhận ngay trong ngày',
      price: 'Linh hoạt theo kiện',
      desc: 'Quần áo, mỹ phẩm, quà quê, thuốc men gửi xe đưa đón tận nơi chu đáo.',
      highlight: 'Phổ Biến Nhất',
    },
    {
      id: 'cargo-3',
      type: 'Nông sản, Đặc sản, Hàng nặng / cồng kềnh',
      time: 'Sắp xếp khoang riêng sạch sẽ',
      price: 'Linh hoạt theo kiện',
      desc: 'Cà phê, tiêu hạt, trái cây Tây Nguyên, hải sản Bình Định đóng thùng xốp bảo quản mát.',
      highlight: 'Bảo Đảm 100%',
    },
  ],
  about: {
    badge: 'Kinh nghiệm & Uy tín hơn 10 năm',
    title: 'Hành Trình Gắn Kết Nghĩa Tình Gia Lai ⇄ Bình Định',
    description1: 'Nhà Xe Hồng Mạnh tự hào là người bạn đồng hành tin cậy của hàng ngàn bà con trên tuyến đường huyết mạch Quốc Lộ 19 nối liền cao nguyên Gia Lai và miền duyên hải Bình Định.',
    description2: 'Với tôn chỉ "Mỗi Chuyến Đi Là Một Trải Nghiệm Thư Thái", chúng tôi đầu tư dàn xe Limousine JAC Sunray đời mới 2025 biển kiểm soát 81H-037.61 với nội thất trần LED ánh sao la bàn 3D độc quyền.',
    stats: [
      { id: 'stat-1', value: '10+', label: 'Năm Phục Vụ', subLabel: 'Bà con hai tỉnh' },
      { id: 'stat-2', value: '50.000+', label: 'Chuyến Xe An Toàn', subLabel: 'Vượt đèo An Khê' },
      { id: 'stat-3', value: '99.8%', label: 'Hài Lòng Tuyệt Đối', subLabel: 'Đánh giá 5 sao' },
      { id: 'stat-4', value: '24/7', label: 'Hỗ Trợ Đặt Vé', subLabel: 'Hotline & Zalo' },
    ],
    highlights: [
      { id: 'hl-1', title: 'Hơn 10 Năm Uy Tín', desc: 'Thương hiệu vận tải được bà con Gia Lai và Bình Định trọn niềm tin yêu, thân quen trên từng chuyến đi.' },
      { id: 'hl-2', title: 'An Toàn Chuẩn Mực', desc: 'Đội ngũ bác tài thâm niên, tay lái điềm đạm, xe bảo dưỡng kỹ thuật nghiêm ngặt trước mỗi chuyến xuất bến.' },
      { id: 'hl-3', title: 'Đưa Đón Tận Tình', desc: 'Hỗ trợ đón trả tận nhà, phụ xe nhiệt tình xách hành lý, ân cần hỗ trợ người lớn tuổi và trẻ nhỏ.' },
      { id: 'hl-4', title: 'Giá Cả Hợp Lý & Minh Bạch', desc: 'Giá vé phải chăng, linh hoạt theo từng chặng đón trả, không phụ thu thất thường, không tăng giá vô lý dịp lễ tết.' },
    ],
  },
  testimonials: [
    {
      id: 'rev-1',
      name: 'Anh Trần Tuấn Hùng',
      title: 'Hành khách thường xuyên',
      route: 'Tuyến Ia Grai ⇄ Sân Bay Phù Cát',
      initials: 'TH',
      rating: 5,
      content: 'Tôi đi công tác từ Ia Grai xuống sân bay Phù Cát mỗi tháng. Bác tài đón tận nhà lúc 05h00 sáng rất đúng giờ, xe chạy êm ru, sạc điện thoại đầy pin khi tới nơi. Lái xe cẩn thận, không bao giờ phóng nhanh vượt ẩu.',
      date: 'Tháng 2/2025',
    },
    {
      id: 'rev-2',
      name: 'Chị Nguyễn Thị Lan',
      title: 'Khách gia đình du lịch',
      route: 'Tuyến Pleiku ⇄ Hoài Ân (Bình Định)',
      initials: 'NL',
      rating: 5,
      content: 'Xe Limousine 81H-037.61 trần ánh sao đổi màu đẹp lung linh, hai con nhỏ nhà mình lên xe là ngủ say sưa suốt đường đèo An Khê. Bác tài rất nhã nhặn, dừng trạm cơm lam gà nướng ăn rất ngon và sạch sẽ.',
      date: 'Tháng 1/2025',
    },
    {
      id: 'rev-3',
      name: 'Bác Lê Văn Doanh',
      title: 'Bà con tuyến Ia Kha ⇄ Bồng Sơn',
      route: 'Tuyến Gia Lai ⇄ Bồng Sơn & Phù Mỹ',
      initials: 'LD',
      rating: 5,
      content: 'Người lớn tuổi như tôi đi xe sợ nhất mùi xe và cảnh nhồi nhét. Đi xe Hồng Mạnh thì yên tâm 100%, ghế da ngả êm ái, phụ xe xách vali tận tay, giá vé hợp lý theo từng chặng đón trả. Tôi chỉ chọn Hồng Mạnh mỗi lần về quê!',
      date: 'Tháng 2/2025',
    },
  ],
};

const STORAGE_KEY = 'hongmanh_landing_content';

type ContentSubscriber = (content: LandingContent) => void;

class LandingContentService {
  private content: LandingContent;
  private subscribers: ContentSubscriber[] = [];

  constructor() {
    this.content = this.loadContent();
    if (isSupabaseConfigured) {
      this.syncFromCloud();
    }
  }

  public async syncFromCloud(): Promise<void> {
    if (!isSupabaseConfigured) return;
    try {
      const cloudContent = await fetchAppConfigFromSupabase<LandingContent>('landing_content');
      if (cloudContent) {
        const heroData = (cloudContent.hero || {}) as Partial<LandingHeroContent>;
        this.content = {
          ...DEFAULT_LANDING_CONTENT,
          ...cloudContent,
          visibility: { ...DEFAULT_LANDING_CONTENT.visibility, ...(cloudContent.visibility || {}) },
          hero: {
            ...DEFAULT_LANDING_CONTENT.hero,
            ...heroData,
            experienceTitle: heroData.experienceTitle || DEFAULT_LANDING_CONTENT.hero.experienceTitle,
            experienceShowcase: (heroData.experienceShowcase && heroData.experienceShowcase.length > 0)
              ? heroData.experienceShowcase
              : DEFAULT_HERO_EXPERIENCE,
            vehicleStats: (heroData.vehicleStats && heroData.vehicleStats.length > 0)
              ? heroData.vehicleStats
              : DEFAULT_VEHICLE_STATS,
          },
          about: { ...DEFAULT_LANDING_CONTENT.about, ...(cloudContent.about || {}) },
        };
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(this.content));
        } catch (e) {}
        this.notify();
      }
    } catch (err) {
      console.warn('Lỗi fetch landing_content từ Supabase:', err);
    }
  }

  private loadContent(): LandingContent {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        const heroData = parsed.hero || {};
        return {
          ...DEFAULT_LANDING_CONTENT,
          ...parsed,
          visibility: { ...DEFAULT_LANDING_CONTENT.visibility, ...(parsed.visibility || {}) },
          hero: {
            ...DEFAULT_LANDING_CONTENT.hero,
            ...heroData,
            experienceTitle: heroData.experienceTitle || DEFAULT_LANDING_CONTENT.hero.experienceTitle,
            experienceShowcase: (heroData.experienceShowcase && heroData.experienceShowcase.length > 0)
              ? heroData.experienceShowcase
              : DEFAULT_HERO_EXPERIENCE,
            vehicleStats: (heroData.vehicleStats && heroData.vehicleStats.length > 0)
              ? heroData.vehicleStats
              : DEFAULT_VEHICLE_STATS,
          },
          about: { ...DEFAULT_LANDING_CONTENT.about, ...(parsed.about || {}) },
        };
      }
    } catch (e) {
      console.error('Lỗi khi đọc landing content từ localStorage:', e);
    }
    return DEFAULT_LANDING_CONTENT;
  }

  private save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.content));
    } catch (e) {
      console.error('Lỗi khi lưu landing content:', e);
    }
    this.notify();

    if (isSupabaseConfigured) {
      saveAppConfigToSupabase('landing_content', this.content).catch((err) => {
        console.warn('Lỗi lưu landing_content lên Supabase:', err);
      });
    }
  }

  private notify() {
    const data = { ...this.content };
    this.subscribers.forEach((cb) => {
      try {
        cb(data);
      } catch (err) {
        console.error('Error notifying content subscriber:', err);
      }
    });
  }

  public subscribe(cb: ContentSubscriber): () => void {
    this.subscribers.push(cb);
    cb({ ...this.content });
    return () => {
      this.subscribers = this.subscribers.filter((s) => s !== cb);
    };
  }

  public getContent(): LandingContent {
    return { ...this.content };
  }

  public updateVisibility(key: keyof SectionVisibility, value: boolean) {
    this.content.visibility = {
      ...this.content.visibility,
      [key]: value,
    };
    this.save();
  }

  public updateHero(hero: Partial<LandingHeroContent>) {
    this.content.hero = {
      ...this.content.hero,
      ...hero,
    };
    this.save();
  }

  public updateAbout(about: Partial<LandingAboutContent>) {
    this.content.about = {
      ...this.content.about,
      ...about,
    };
    this.save();
  }

  // --- QUẢN LÝ TIỆN ÍCH (FEATURES) ---
  public addFeature(feature: Omit<LandingFeatureItem, 'id'>): LandingFeatureItem {
    const newFeature: LandingFeatureItem = {
      ...feature,
      id: `feat-${Date.now()}`,
    };
    this.content.features = [...this.content.features, newFeature];
    this.save();
    return newFeature;
  }

  public updateFeature(id: string, updated: Partial<LandingFeatureItem>) {
    this.content.features = this.content.features.map((f) => (f.id === id ? { ...f, ...updated } : f));
    this.save();
  }

  public deleteFeature(id: string) {
    this.content.features = this.content.features.filter((f) => f.id !== id);
    this.save();
  }

  // --- QUẢN LÝ GỬI HÀNG (CARGO) ---
  public addCargoRate(rate: Omit<LandingCargoRate, 'id'>): LandingCargoRate {
    const newRate: LandingCargoRate = {
      ...rate,
      id: `cargo-${Date.now()}`,
    };
    this.content.cargoRates = [...this.content.cargoRates, newRate];
    this.save();
    return newRate;
  }

  public updateCargoRate(id: string, updated: Partial<LandingCargoRate>) {
    this.content.cargoRates = this.content.cargoRates.map((c) => (c.id === id ? { ...c, ...updated } : c));
    this.save();
  }

  public deleteCargoRate(id: string) {
    this.content.cargoRates = this.content.cargoRates.filter((c) => c.id !== id);
    this.save();
  }

  // --- QUẢN LÝ ĐÁNH GIÁ (TESTIMONIALS) ---
  public addTestimonial(review: Omit<LandingReviewItem, 'id'>): LandingReviewItem {
    const newReview: LandingReviewItem = {
      ...review,
      id: `rev-${Date.now()}`,
    };
    this.content.testimonials = [newReview, ...this.content.testimonials];
    this.save();
    return newReview;
  }

  public updateTestimonial(id: string, updated: Partial<LandingReviewItem>) {
    this.content.testimonials = this.content.testimonials.map((t) => (t.id === id ? { ...t, ...updated } : t));
    this.save();
  }

  public deleteTestimonial(id: string) {
    this.content.testimonials = this.content.testimonials.filter((t) => t.id !== id);
    this.save();
  }

  // --- KHÔI PHỤC MẶC ĐỊNH ---
  public resetToDefault() {
    this.content = JSON.parse(JSON.stringify(DEFAULT_LANDING_CONTENT));
    this.save();
  }
}

export const landingContentService = new LandingContentService();
