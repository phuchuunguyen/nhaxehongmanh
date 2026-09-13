import React, { useState, useEffect } from 'react';
import {
  LandingContent,
  LandingFeatureItem,
  LandingCargoRate,
  LandingReviewItem,
  SectionVisibility,
  HeroExperienceItem,
  HeroVehicleStat,
} from '../../types';
import {
  landingContentService,
  DEFAULT_LANDING_CONTENT,
  DEFAULT_HERO_EXPERIENCE,
  DEFAULT_VEHICLE_STATS,
} from '../../services/landingContentService';
import { isSupabaseConfigured, uploadGenericImageToSupabase } from '../../lib/supabase';
import {
  Eye,
  EyeOff,
  Sparkles,
  Layers,
  Edit3,
  Trash2,
  Plus,
  RotateCcw,
  Save,
  CheckCircle2,
  AlertCircle,
  Package,
  MessageSquare,
  Award,
  Type,
  Check,
  Star,
  Armchair,
  Tv,
  Clock,
  MapPin,
  Wifi,
  Coffee,
  ShieldCheck,
  Zap,
  Upload,
  Image as ImageIcon,
  ExternalLink,
} from 'lucide-react';

interface AdminLandingPageTabProps {
  onNavigateToSettings?: () => void;
}

export const AdminLandingPageTab: React.FC<AdminLandingPageTabProps> = ({ onNavigateToSettings }) => {
  const [content, setContent] = useState<LandingContent>(landingContentService.getContent());
  const [activeSubTab, setActiveSubTab] = useState<'visibility' | 'hero' | 'experience' | 'features' | 'cargo' | 'about' | 'testimonials'>('visibility');
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Form states
  // Hero
  const [heroBadge, setHeroBadge] = useState('');
  const [heroHeading, setHeroHeading] = useState('');
  const [heroSubHeading, setHeroSubHeading] = useState('');
  const [heroTags, setHeroTags] = useState<string[]>([]);
  const [newTagInput, setNewTagInput] = useState('');

  // Trải nghiệm xe thực tế (4 góc nhìn & thông số)
  const [experienceTitle, setExperienceTitle] = useState('');
  const [experienceShowcase, setExperienceShowcase] = useState<HeroExperienceItem[]>([]);
  const [vehicleStats, setVehicleStats] = useState<HeroVehicleStat[]>([]);

  // About
  const [aboutBadge, setAboutBadge] = useState('');
  const [aboutTitle, setAboutTitle] = useState('');
  const [aboutDesc1, setAboutDesc1] = useState('');
  const [aboutDesc2, setAboutDesc2] = useState('');
  const [aboutStats, setAboutStats] = useState(content.about.stats);

  // Modal State for Feature
  const [editingFeature, setEditingFeature] = useState<LandingFeatureItem | null>(null);
  const [isFeatureModalOpen, setIsFeatureModalOpen] = useState(false);
  const [featureForm, setFeatureForm] = useState({ title: '', desc: '', tag: '', iconType: 'armchair' });

  // Modal State for Cargo
  const [editingCargo, setEditingCargo] = useState<LandingCargoRate | null>(null);
  const [isCargoModalOpen, setIsCargoModalOpen] = useState(false);
  const [cargoForm, setCargoForm] = useState({ type: '', time: '', price: '', desc: '', highlight: '' });

  // Modal State for Testimonial
  const [editingReview, setEditingReview] = useState<LandingReviewItem | null>(null);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [reviewForm, setReviewForm] = useState({
    name: '',
    title: '',
    route: '',
    rating: 5,
    content: '',
    date: '',
  });

  useEffect(() => {
    const unsub = landingContentService.subscribe((updated) => {
      setContent(updated);
      setHeroBadge(updated.hero.badgeText);
      setHeroHeading(updated.hero.mainHeading);
      setHeroSubHeading(updated.hero.subHeading);
      setHeroTags(updated.hero.highlightTags || []);
      setExperienceTitle(updated.hero.experienceTitle || 'Trải nghiệm thực tế xe 81H-037.61');
      setExperienceShowcase(
        updated.hero.experienceShowcase && updated.hero.experienceShowcase.length > 0
          ? updated.hero.experienceShowcase
          : DEFAULT_HERO_EXPERIENCE
      );
      setVehicleStats(
        updated.hero.vehicleStats && updated.hero.vehicleStats.length > 0
          ? updated.hero.vehicleStats
          : DEFAULT_VEHICLE_STATS
      );
      setAboutBadge(updated.about.badge);
      setAboutTitle(updated.about.title);
      setAboutDesc1(updated.about.description1);
      setAboutDesc2(updated.about.description2);
      setAboutStats(updated.about.stats || []);
    });
    return () => unsub();
  }, []);

  const showNotification = (message: string, type: 'success' | 'error' = 'success') => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3500);
  };

  // Toggle visibility
  const handleToggleVisibility = (key: keyof SectionVisibility) => {
    const current = content.visibility[key];
    landingContentService.updateVisibility(key, !current);
    showNotification(`Đã ${!current ? 'bật hiển thị' : 'ẩn'} khối giao diện.`);
  };

  // Save Hero
  const handleSaveHero = (e: React.FormEvent) => {
    e.preventDefault();
    landingContentService.updateHero({
      badgeText: heroBadge.trim(),
      mainHeading: heroHeading.trim(),
      subHeading: heroSubHeading.trim(),
      highlightTags: heroTags,
    });
    showNotification('Đã cập nhật nội dung Banner Hero thành công!');
  };

  // Hero tag handlers
  const handleAddHeroTag = () => {
    if (!newTagInput.trim()) return;
    if (heroTags.includes(newTagInput.trim())) return;
    setHeroTags([...heroTags, newTagInput.trim()]);
    setNewTagInput('');
  };

  const handleRemoveHeroTag = (index: number) => {
    setHeroTags(heroTags.filter((_, i) => i !== index));
  };

  // Handlers cho khối Trải Nghiệm Xe (4 góc nhìn ảnh & thông số)
  const handleUpdateShowcaseItem = (id: string, field: keyof HeroExperienceItem, value: string) => {
    setExperienceShowcase((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const handleFileUploadForShowcase = async (id: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      showNotification('File ảnh quá lớn (tối đa 5MB). Vui lòng chọn file ảnh dung lượng nhỏ hơn.', 'error');
      return;
    }

    if (isSupabaseConfigured) {
      showNotification('Đang tải ảnh lên Cloud Storage...');
      const cloudUrl = await uploadGenericImageToSupabase(file, 'showcase');
      if (cloudUrl) {
        handleUpdateShowcaseItem(id, 'url', cloudUrl);
        showNotification('Đã tải ảnh lên Cloud thành công! Nhớ bấm nút "Lưu Toàn Bộ Trải Nghiệm Xe" để đồng bộ sang điện thoại và máy tính.');
        return;
      }
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        handleUpdateShowcaseItem(id, 'url', reader.result);
        showNotification('Đã tải ảnh lên thành công! Nhớ bấm nút "Lưu Thay Đổi" để cập nhật trang chủ.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleResetShowcaseItem = (id: string) => {
    const def = DEFAULT_HERO_EXPERIENCE.find((item) => item.id === id);
    if (def) {
      setExperienceShowcase((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                url: def.url,
                tabLabel: def.tabLabel,
                title: def.title,
                tag: def.tag,
              }
            : item
        )
      );
      showNotification(`Đã khôi phục ảnh và nội dung mẫu cho góc nhìn "${def.tabLabel}".`);
    }
  };

  // Thêm 1 góc nhìn ảnh mới
  const handleAddShowcaseItem = () => {
    const newId = `exp-${Date.now()}`;
    const newItem: HeroExperienceItem = {
      id: newId,
      tabLabel: `Góc nhìn ${experienceShowcase.length + 1}`,
      title: 'Xe VIP Hồng Mạnh 81H-037.61',
      tag: 'Hình ảnh thực tế',
      url: '/images/xe-hong-manh-dau-81H03761.svg',
    };
    setExperienceShowcase([...experienceShowcase, newItem]);
    showNotification('Đã thêm 1 góc nhìn ảnh mới! Bạn hãy tải ảnh và chỉnh sửa tên tab nhé.');
  };

  // Xóa 1 góc nhìn ảnh
  const handleDeleteShowcaseItem = (id: string, label: string) => {
    if (experienceShowcase.length <= 1) {
      showNotification('Bạn cần giữ lại ít nhất 1 góc nhìn ảnh để hiển thị trên website!', 'error');
      return;
    }
    if (window.confirm(`Bạn có chắc chắn muốn XÓA góc nhìn "${label}" này không?`)) {
      setExperienceShowcase((prev) => prev.filter((item) => item.id !== id));
      showNotification(`Đã xóa góc nhìn "${label}". Nhớ bấm "Lưu Toàn Bộ Trải Nghiệm Xe" để áp dụng!`);
    }
  };

  // Khôi phục cả 4 góc nhìn mặc định
  const handleResetAllShowcase = () => {
    if (window.confirm('Bạn có chắc muốn khôi phục lại 4 góc nhìn và thông số ban đầu của xe không?')) {
      setExperienceShowcase(DEFAULT_HERO_EXPERIENCE);
      setVehicleStats(DEFAULT_VEHICLE_STATS);
      setExperienceTitle('Trải nghiệm thực tế xe 81H-037.61');
      showNotification('Đã khôi phục toàn bộ về 4 góc nhìn xe và thông số ban đầu!');
    }
  };

  // Thêm 1 thông số mới
  const handleAddVehicleStat = () => {
    setVehicleStats((prev) => [
      ...prev,
      { label: `Thông số ${prev.length + 1}`, value: 'Giá trị mới', highlight: false },
    ]);
    showNotification('Đã thêm 1 thông số mới!');
  };

  // Xóa 1 thông số
  const handleDeleteVehicleStat = (index: number) => {
    if (vehicleStats.length <= 1) {
      showNotification('Cần giữ lại ít nhất 1 thông số!', 'error');
      return;
    }
    setVehicleStats((prev) => prev.filter((_, idx) => idx !== index));
    showNotification('Đã xóa thông số.');
  };

  const handleUpdateVehicleStat = (index: number, field: keyof HeroVehicleStat, value: string | boolean) => {
    setVehicleStats((prev) =>
      prev.map((stat, idx) => (idx === index ? { ...stat, [field]: value } : stat))
    );
  };

  const handleSaveExperience = (e: React.FormEvent) => {
    e.preventDefault();
    landingContentService.updateHero({
      experienceTitle: experienceTitle.trim(),
      experienceShowcase,
      vehicleStats,
    });
    showNotification('Đã lưu toàn bộ hình ảnh và thông số khối Trải Nghiệm Xe thành công!');
  };

  // Save About
  const handleSaveAbout = (e: React.FormEvent) => {
    e.preventDefault();
    landingContentService.updateAbout({
      badge: aboutBadge.trim(),
      title: aboutTitle.trim(),
      description1: aboutDesc1.trim(),
      description2: aboutDesc2.trim(),
      stats: aboutStats,
    });
    showNotification('Đã lưu nội dung mục Giới Thiệu & Thống Kê!');
  };

  const handleUpdateStat = (id: string, field: 'value' | 'label' | 'subLabel', val: string) => {
    setAboutStats((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: val } : item))
    );
  };

  // Feature actions
  const handleOpenAddFeature = () => {
    setEditingFeature(null);
    setFeatureForm({ title: '', desc: '', tag: '', iconType: 'armchair' });
    setIsFeatureModalOpen(true);
  };

  const handleOpenEditFeature = (item: LandingFeatureItem) => {
    setEditingFeature(item);
    setFeatureForm({
      title: item.title,
      desc: item.desc,
      tag: item.tag,
      iconType: item.iconType || 'armchair',
    });
    setIsFeatureModalOpen(true);
  };

  const handleSaveFeatureModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!featureForm.title.trim() || !featureForm.desc.trim()) {
      showNotification('Vui lòng điền đủ tiêu đề và mô tả tiện ích.', 'error');
      return;
    }

    if (editingFeature) {
      landingContentService.updateFeature(editingFeature.id, featureForm);
      showNotification('Đã cập nhật tiện ích xe!');
    } else {
      landingContentService.addFeature(featureForm);
      showNotification('Đã thêm tiện ích xe mới thành công!');
    }
    setIsFeatureModalOpen(false);
  };

  const handleDeleteFeature = (id: string, title: string) => {
    if (window.confirm(`Bạn có chắc muốn xóa tiện ích "${title}" khỏi trang chủ không?`)) {
      landingContentService.deleteFeature(id);
      showNotification(`Đã xóa tiện ích "${title}".`);
    }
  };

  // Cargo actions
  const handleOpenAddCargo = () => {
    setEditingCargo(null);
    setCargoForm({ type: '', time: '', price: '', desc: '', highlight: 'Phổ Biến' });
    setIsCargoModalOpen(true);
  };

  const handleOpenEditCargo = (item: LandingCargoRate) => {
    setEditingCargo(item);
    setCargoForm({
      type: item.type,
      time: item.time,
      price: item.price,
      desc: item.desc,
      highlight: item.highlight,
    });
    setIsCargoModalOpen(true);
  };

  const handleSaveCargoModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cargoForm.type.trim() || !cargoForm.price.trim()) {
      showNotification('Vui lòng nhập loại hàng và mức giá.', 'error');
      return;
    }

    if (editingCargo) {
      landingContentService.updateCargoRate(editingCargo.id, cargoForm);
      showNotification('Đã cập nhật gói cước gửi hàng!');
    } else {
      landingContentService.addCargoRate(cargoForm);
      showNotification('Đã thêm gói cước gửi hàng mới!');
    }
    setIsCargoModalOpen(false);
  };

  const handleDeleteCargo = (id: string, type: string) => {
    if (window.confirm(`Bạn có chắc muốn xóa gói cước "${type}" không?`)) {
      landingContentService.deleteCargoRate(id);
      showNotification(`Đã xóa gói cước "${type}".`);
    }
  };

  // Testimonial actions
  const handleOpenAddReview = () => {
    setEditingReview(null);
    setReviewForm({
      name: '',
      title: 'Hành khách thường xuyên',
      route: 'Tuyến Ia Grai ⇄ Bình Định',
      rating: 5,
      content: '',
      date: `Tháng ${new Date().getMonth() + 1}/${new Date().getFullYear()}`,
    });
    setIsReviewModalOpen(true);
  };

  const handleOpenEditReview = (item: LandingReviewItem) => {
    setEditingReview(item);
    setReviewForm({
      name: item.name,
      title: item.title,
      route: item.route,
      rating: item.rating,
      content: item.content,
      date: item.date,
    });
    setIsReviewModalOpen(true);
  };

  const handleSaveReviewModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewForm.name.trim() || !reviewForm.content.trim()) {
      showNotification('Vui lòng nhập họ tên khách và nội dung đánh giá.', 'error');
      return;
    }

    const initials = reviewForm.name
      .trim()
      .split(' ')
      .filter(Boolean)
      .slice(-2)
      .map((w) => w[0].toUpperCase())
      .join('') || 'KH';

    if (editingReview) {
      landingContentService.updateTestimonial(editingReview.id, {
        ...reviewForm,
        initials,
      });
      showNotification('Đã cập nhật đánh giá khách hàng!');
    } else {
      landingContentService.addTestimonial({
        ...reviewForm,
        initials,
      });
      showNotification('Đã thêm đánh giá của khách hàng thành công!');
    }
    setIsReviewModalOpen(false);
  };

  const handleDeleteReview = (id: string, name: string) => {
    if (window.confirm(`Bạn có chắc muốn xóa nhận xét của "${name}" không?`)) {
      landingContentService.deleteTestimonial(id);
      showNotification(`Đã xóa nhận xét của "${name}".`);
    }
  };

  // Reset to default
  const handleResetDefault = () => {
    if (
      window.confirm(
        'Bạn có chắc chắn muốn KHÔI PHỤC TOÀN BỘ nội dung Landing Page về bản thiết kế mặc định ban đầu không?'
      )
    ) {
      landingContentService.resetToDefault();
      showNotification('Đã khôi phục toàn bộ giao diện & nội dung về mặc định!');
    }
  };

  return (
    <div className="space-y-6">
      {/* Tiêu đề & Nút khôi phục */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-[#111726] border border-white/[0.08] shadow-lg">
        <div>
          <h3 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-amber-400" />
            <span>Quản Trị Giao Diện & Nội Dung Trang Chủ (Landing Page)</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Tùy chỉnh bật/tắt, chỉnh sửa chữ, số điện thoại, thêm xóa tiện ích xe, dịch vụ gửi hàng và đánh giá
          </p>
        </div>

        <button
          type="button"
          onClick={handleResetDefault}
          className="px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-red-500/20 text-slate-300 hover:text-red-400 border border-white/[0.1] hover:border-red-500/30 text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer self-start sm:self-auto"
          title="Đưa trang chủ về trạng thái thiết kế ban đầu"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Khôi Phục Mặc Định</span>
        </button>
      </div>

      {/* Thông báo thao tác */}
      {notification && (
        <div
          className={`p-3.5 rounded-xl text-xs flex items-center gap-2 border shadow-lg animate-in fade-in duration-200 ${
            notification.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
              : 'bg-red-500/10 border-red-500/30 text-red-400'
          }`}
        >
          {notification.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{notification.message}</span>
        </div>
      )}

      {/* Sub Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-white/[0.08]">
        {[
          { id: 'visibility', label: '1. Bật/Tắt Các Khối', icon: Eye },
          { id: 'hero', label: '2. Banner & Khẩu Hiệu', icon: Type },
          { id: 'experience', label: '3. Trải Nghiệm Xe (4 Ảnh & Thông Số)', icon: Sparkles },
          { id: 'features', label: `4. Tiện Ích Xe (${content.features.length})`, icon: Armchair },
          { id: 'cargo', label: `5. Cước Gửi Hàng (${content.cargoRates.length})`, icon: Package },
          { id: 'about', label: '6. Giới Thiệu & Thống Kê', icon: Award },
          { id: 'testimonials', label: `7. Đánh Giá Khách (${content.testimonials.length})`, icon: MessageSquare },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id as any)}
              className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                isActive
                  ? 'bg-amber-400 text-slate-950 font-black shadow-md shadow-amber-500/20'
                  : 'bg-[#111726] text-slate-400 hover:text-white border border-white/[0.06]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: BẬT / TẮT CÁC KHỐI TRÊN LANDING PAGE */}
      {activeSubTab === 'visibility' && (
        <div className="p-6 rounded-2xl bg-[#111726] border border-white/[0.08] space-y-4">
          <div className="border-b border-white/[0.06] pb-3">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <Eye className="w-4 h-4 text-amber-400" />
              <span>Quản Lý Bật / Tắt Hiển Thị Các Khối (Section Visibility)</span>
            </h4>
            <p className="text-xs text-slate-400 mt-1">
              Bạn có thể dễ dàng ẩn hoặc hiện bất kỳ phần nào trên trang chủ chỉ bằng 1 cú nhấp chuột.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
            {[
              { key: 'hero', name: 'Banner Hero & Form Tìm Chuyến', desc: 'Banner đầu trang với xe 81H-037.61 và form chọn ngày' },
              { key: 'schedule', name: 'Lịch Trình & Điểm Dừng QL19', desc: 'Bảng giờ xuất bến 05h00 & 10h00, các điểm dừng đèo An Khê' },
              { key: 'cargo', name: 'Dịch Vụ Gửi Hàng Hỏa Tốc', desc: 'Bảng cước tài liệu, bưu phẩm, nông sản chuyển phát nhanh' },
              { key: 'features', name: 'Tiện Ích 5 Sao Xe Limousine', desc: 'Khoang ghế da VIP, trần ánh sao la bàn 3D, wifi, nước uống' },
              { key: 'maps', name: 'Bản Đồ Chỉ Đường & Điểm Đón', desc: 'Bản đồ trực quan bến đón Gia Lai và Bình Định' },
              { key: 'gallery', name: 'Thư Viện Hình Ảnh Thực Tế', desc: 'Bộ sưu tập ảnh xe, nội thất, khách hàng đồng bộ từ Database' },
              { key: 'about', name: 'Giới Thiệu 10+ Năm Uy Tín', desc: 'Số liệu thống kê, cam kết dịch vụ và hình ảnh nhà sàn' },
              { key: 'testimonials', name: 'Đánh Giá Khách Hàng Thực Tế', desc: 'Các nhận xét 5 sao của bà con đi lại hai tỉnh' },
              { key: 'floatingActions', name: 'Nút Nổi Hotline & Zalo Nhanh', desc: 'Các nút tròn liên hệ nổi ở góc dưới bên phải màn hình' },
            ].map((sec) => {
              const isShown = content.visibility[sec.key as keyof SectionVisibility];
              return (
                <div
                  key={sec.key}
                  className={`p-4 rounded-2xl border transition-all flex items-start justify-between gap-3 ${
                    isShown
                      ? 'bg-[#090d16] border-amber-400/30 shadow-md'
                      : 'bg-black/30 border-white/[0.04] opacity-60'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-white">{sec.name}</span>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                          isShown
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : 'bg-slate-800 text-slate-500'
                        }`}
                      >
                        {isShown ? 'Đang hiện' : 'Đang ẩn'}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">{sec.desc}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleToggleVisibility(sec.key as keyof SectionVisibility)}
                    className={`p-2 rounded-xl transition-colors cursor-pointer shrink-0 ${
                      isShown
                        ? 'bg-amber-400 text-slate-950 hover:bg-amber-300 shadow-sm'
                        : 'bg-slate-800 text-slate-400 hover:text-white'
                    }`}
                    title={isShown ? 'Bấm để ẩn khối này' : 'Bấm để hiển thị khối này'}
                  >
                    {isShown ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: BANNER HERO & KHẨU HIỆU */}
      {activeSubTab === 'hero' && (
        <form onSubmit={handleSaveHero} className="p-6 rounded-2xl bg-[#111726] border border-white/[0.08] space-y-5">
          <div className="border-b border-white/[0.06] pb-3 flex items-center justify-between">
            <div>
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <Type className="w-4 h-4 text-amber-400" />
                <span>Chỉnh Sửa Banner Hero & Khẩu Hiệu Đầu Trang</span>
              </h4>
              <p className="text-xs text-slate-400 mt-1">
                Tùy chỉnh thông điệp gây ấn tượng đầu tiên khi hành khách vừa vào website
              </p>
            </div>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs flex items-center gap-1.5 transition-all shadow-md shadow-amber-500/20 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Lưu Banner Hero</span>
            </button>
          </div>

          <div className="space-y-4 text-xs">
            {/* Hộp Chuyển Nhanh Quản Lý Logo */}
            <div className="p-3.5 rounded-xl bg-[#090d16] border border-white/[0.08] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full border border-amber-400/50 overflow-hidden bg-slate-900 shrink-0 flex items-center justify-center p-0.5">
                  <img src="/images/logo-hong-manh.png" alt="Logo" className="w-full h-full object-cover rounded-full" />
                </div>
                <div>
                  <div className="font-bold text-white text-xs">Logo Thương Hiệu Nhà Xe (Thêm / Sửa / Tải Lên / Xóa)</div>
                  <p className="text-[11px] text-slate-400">Tải ảnh logo riêng từ máy tính hoặc xóa logo để dùng biểu tượng xe mặc định.</p>
                </div>
              </div>
              {onNavigateToSettings && (
                <button
                  type="button"
                  onClick={onNavigateToSettings}
                  className="px-3.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs shrink-0 transition-colors cursor-pointer"
                >
                  Đến Cài Đặt Logo ➔
                </button>
              )}
            </div>

            <div>
              <label className="block font-bold text-slate-300 mb-1">
                Badge Tiêu Đề Nhỏ (Huy hiệu trên cùng)
              </label>
              <input
                type="text"
                value={heroBadge}
                onChange={(e) => setHeroBadge(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.1] text-white focus:border-amber-400 font-medium"
                placeholder="Ví dụ: Xe Limousine VIP Tuyến Cố Định Hàng Ngày"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-300 mb-1">
                Tiêu Đề Chính (H1 - Khẩu hiệu lớn)
              </label>
              <input
                type="text"
                value={heroHeading}
                onChange={(e) => setHeroHeading(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.1] text-white focus:border-amber-400 font-bold text-sm"
                placeholder="Ví dụ: HÀNH TRÌNH ĐẲNG CẤP GIA LAI ⇄ BÌNH ĐỊNH"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-300 mb-1">
                Đoạn Văn Mô Tả Dưới Tiêu Đề
              </label>
              <textarea
                rows={3}
                value={heroSubHeading}
                onChange={(e) => setHeroSubHeading(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.1] text-white focus:border-amber-400 leading-relaxed"
                placeholder="Mô tả hành trình, đón trả tận nhà..."
              />
            </div>

            {/* Quản lý các nhãn cam kết (Tags) */}
            <div>
              <label className="block font-bold text-slate-300 mb-2">
                Các Nhãn Cam Kết Nổi Bật (Có thể thêm, sửa, xóa)
              </label>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                {heroTags.map((tag, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#090d16] border border-amber-400/30 text-amber-300 font-bold text-xs"
                  >
                    <span>{tag}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveHeroTag(idx)}
                      className="text-slate-400 hover:text-red-400 transition-colors ml-1 cursor-pointer"
                      title="Xóa nhãn này"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>

              {/* Form thêm tag mới */}
              <div className="flex items-center gap-2 max-w-md">
                <input
                  type="text"
                  value={newTagInput}
                  onChange={(e) => setNewTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddHeroTag();
                    }
                  }}
                  placeholder="Nhập cam kết mới (ví dụ: 'Ghế massage', 'Đón sân bay')..."
                  className="flex-1 px-3 py-2 rounded-xl bg-[#090d16] border border-white/[0.1] text-white focus:border-amber-400 text-xs"
                />
                <button
                  type="button"
                  onClick={handleAddHeroTag}
                  className="px-3 py-2 rounded-xl bg-white/[0.08] hover:bg-white/[0.15] text-white font-bold text-xs flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-amber-400" />
                  <span>Thêm</span>
                </button>
              </div>
            </div>

            {/* Banner chuyển nhanh qua Tab 3 Trải Nghiệm Xe */}
            <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mt-4">
              <div className="flex items-center gap-2.5 text-amber-300">
                <Sparkles className="w-5 h-5 shrink-0 text-amber-400" />
                <div>
                  <div className="font-bold text-xs text-white">Bạn muốn thay 4 ảnh & thông số xe (Khối Trải Nghiệm Xe)?</div>
                  <p className="text-[11px] text-slate-300">Đổi ảnh Ngoại thất, Trần LED 3D, Ghế VIP, Lộ trình QL19 và 3 thông số Dòng xe, Thời gian, Cự ly.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveSubTab('experience')}
                className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs transition-colors shrink-0 cursor-pointer shadow-md shadow-amber-500/10 self-start sm:self-auto"
              >
                Qua Tab 3 Trải Nghiệm Xe ➔
              </button>
            </div>
          </div>
        </form>
      )}

      {/* TAB 3: TRẢI NGHIỆM THỰC TẾ XE (4 GÓC NHÌN ẢNH & THÔNG SỐ) */}
      {activeSubTab === 'experience' && (
        <form onSubmit={handleSaveExperience} className="p-6 rounded-2xl bg-[#111726] border border-white/[0.08] space-y-6">
          <div className="border-b border-white/[0.06] pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>Quản Trị 4 Góc Nhìn Ảnh Thực Tế Xe & Thông Số Tuyến</span>
              </h4>
              <p className="text-xs text-slate-400 mt-1">
                Tùy chỉnh tiêu đề khối, tải ảnh thực tế xe chụp từ điện thoại/máy tính hoặc dán link ảnh cho từng tab (Ngoại thất, Trần LED 3D, Ghế VIP, Lộ trình)
              </p>
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs flex items-center gap-1.5 transition-all shadow-lg shadow-amber-500/20 cursor-pointer self-start sm:self-auto"
            >
              <Save className="w-4 h-4" />
              <span>Lưu Toàn Bộ Trải Nghiệm Xe</span>
            </button>
          </div>

          {/* 1. Tiêu đề khối trải nghiệm xe */}
          <div className="p-4 rounded-xl bg-[#090d16] border border-white/[0.08] space-y-2">
            <label className="block text-xs font-bold text-slate-300">
              Tiêu Đề Khối Trải Nghiệm (Hiển thị góc trên bên trái khung ảnh)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={experienceTitle}
                onChange={(e) => setExperienceTitle(e.target.value)}
                placeholder="Ví dụ: Trải nghiệm thực tế xe 81H-037.61"
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/[0.1] text-white focus:border-amber-400 text-xs font-bold"
              />
              <button
                type="button"
                onClick={() => setExperienceTitle('Trải nghiệm thực tế xe 81H-037.61')}
                className="px-3 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-slate-300 text-[11px] font-semibold transition-colors cursor-pointer"
                title="Khôi phục tiêu đề mẫu"
              >
                Mặc định
              </button>
            </div>
          </div>

          {/* 2. Danh sách Góc Nhìn Hình Ảnh (Tabs) - Thêm / Sửa / Xóa */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-white/[0.06]">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                  <ImageIcon className="w-4 h-4" />
                  <span>Danh Sách Góc Nhìn Ảnh Xe ({experienceShowcase.length} góc nhìn)</span>
                </span>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Bạn có thể <strong>Thêm góc nhìn mới</strong>, <strong>Sửa tên tab/ảnh</strong> hoặc <strong>Xóa bớt</strong> theo ý muốn.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleResetAllShowcase}
                  className="px-3 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-slate-300 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                  title="Khôi phục lại bộ 4 ảnh mẫu ban đầu của xe"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Khôi phục 4 ảnh gốc</span>
                </button>

                <button
                  type="button"
                  onClick={handleAddShowcaseItem}
                  className="px-4 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs flex items-center gap-1.5 transition-all shadow-md shadow-amber-500/20 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Thêm Góc Nhìn Mới</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {experienceShowcase.map((item, index) => (
                <div
                  key={item.id}
                  className="p-4 rounded-2xl bg-[#090d16] border border-white/[0.08] hover:border-amber-400/40 transition-all space-y-4 flex flex-col justify-between"
                >
                  {/* Header Card */}
                  <div className="flex items-center justify-between pb-2 border-b border-white/[0.06]">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-lg bg-amber-400/20 text-amber-400 text-xs font-black flex items-center justify-center border border-amber-400/30">
                        {index + 1}
                      </span>
                      <span className="text-xs font-extrabold text-white">Góc nhìn: {item.tabLabel}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleResetShowcaseItem(item.id)}
                        className="text-[11px] text-slate-400 hover:text-amber-400 flex items-center gap-1 transition-colors cursor-pointer"
                        title="Khôi phục ảnh mẫu vẽ ban đầu"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span className="hidden sm:inline">Mẫu gốc</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteShowcaseItem(item.id, item.tabLabel)}
                        className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/25 text-red-400 border border-red-500/20 hover:border-red-500/40 transition-all cursor-pointer"
                        title={`Xóa góc nhìn "${item.tabLabel}" này`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Ảnh Xem Trước Trực Quan */}
                  <div className="relative aspect-[16/10] rounded-xl overflow-hidden bg-black/60 border border-white/[0.1] group">
                    <img
                      src={item.url}
                      alt={item.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.src = '/images/xe-hong-manh-duoi-81H03761.svg';
                      }}
                    />
                    {/* Overlay mô phỏng thực tế trên trang chủ */}
                    <div className="absolute bottom-2 left-2 right-2 p-2 rounded-lg bg-slate-950/85 backdrop-blur-sm border border-white/[0.1] flex items-center justify-between">
                      <div className="truncate pr-2">
                        <div className="text-[11px] font-bold text-white truncate">{item.title || 'Chưa có tiêu đề'}</div>
                        <div className="text-[10px] text-amber-400 truncate">{item.tag || 'Chưa có ghi chú'}</div>
                      </div>
                      <span className="text-[9px] px-2 py-0.5 rounded bg-white/10 text-slate-300 shrink-0">
                        Tab: {item.tabLabel}
                      </span>
                    </div>
                  </div>

                  {/* Các ô nhập liệu nội dung */}
                  <div className="space-y-2.5 text-xs">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-400 mb-1">
                          Tên Nút Bấm Tab (Menu)
                        </label>
                        <input
                          type="text"
                          value={item.tabLabel}
                          onChange={(e) => handleUpdateShowcaseItem(item.id, 'tabLabel', e.target.value)}
                          placeholder="Ví dụ: Ngoại thất / Ghế VIP..."
                          className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/[0.1] text-white focus:border-amber-400 font-bold text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-400 mb-1">
                          Ghi Chú Phụ (Dòng chữ vàng)
                        </label>
                        <input
                          type="text"
                          value={item.tag}
                          onChange={(e) => handleUpdateShowcaseItem(item.id, 'tag', e.target.value)}
                          placeholder="Ví dụ: Ngoại thất đời mới 2025..."
                          className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/[0.1] text-white focus:border-amber-400 text-xs"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-400 mb-1">
                        Tiêu Đề Ảnh (Hiển thị to góc dưới ảnh)
                      </label>
                      <input
                        type="text"
                        value={item.title}
                        onChange={(e) => handleUpdateShowcaseItem(item.id, 'title', e.target.value)}
                        placeholder="Ví dụ: JAC Sunray VIP 2025 81H-037.61"
                        className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/[0.1] text-white focus:border-amber-400 font-bold text-xs"
                      />
                    </div>

                    {/* Bộ Chọn / Tải Hình Ảnh */}
                    <div className="pt-2 border-t border-white/[0.06] space-y-2">
                      <label className="block text-[11px] font-bold text-amber-300">
                        Thay Đổi Hình Ảnh:
                      </label>

                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                        {/* Nút Upload File Từ Máy */}
                        <label className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-amber-400/10 hover:bg-amber-400/20 text-amber-300 border border-amber-400/30 font-bold text-xs transition-all cursor-pointer">
                          <Upload className="w-3.5 h-3.5" />
                          <span>Tải Ảnh Từ Máy Tính / Điện Thoại</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleFileUploadForShowcase(item.id, e)}
                            className="hidden"
                          />
                        </label>
                      </div>

                      {/* Hoặc Dán Link URL Ảnh Trực Tiếp */}
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-slate-400 shrink-0">Hoặc dán Link:</span>
                        <input
                          type="text"
                          value={item.url}
                          onChange={(e) => handleUpdateShowcaseItem(item.id, 'url', e.target.value)}
                          placeholder="Dán link ảnh https://... hoặc /images/..."
                          className="flex-1 px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/[0.08] text-slate-300 text-[11px] focus:border-amber-400 font-mono truncate"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Nút Thêm Thẻ Mới Nhanh */}
            <button
              type="button"
              onClick={handleAddShowcaseItem}
              className="w-full p-4 rounded-2xl border-2 border-dashed border-white/[0.1] hover:border-amber-400/50 bg-white/[0.01] hover:bg-amber-400/[0.02] text-slate-400 hover:text-amber-400 font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Bấm để Thêm 1 Góc Nhìn Ảnh Xe Mới (Ví dụ: Cốp Xe, Ghế Lái, Đuôi Xe...)</span>
            </button>
          </div>

          {/* 3. Chỉnh sửa Thông Số Xe Dưới Ảnh - Thêm / Sửa / Xóa */}
          <div className="p-4 rounded-2xl bg-[#090d16] border border-white/[0.08] space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/[0.06] pb-2">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                  Thông Số Nhanh Hiển Thị Dưới Khung Ảnh ({vehicleStats.length} thông số)
                </span>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Các thông tin nổi bật như Dòng xe, Thời gian chạy trung bình và Cự ly lộ trình
                </p>
              </div>

              <button
                type="button"
                onClick={handleAddVehicleStat}
                className="px-3 py-1 rounded-xl bg-white/[0.08] hover:bg-amber-400/20 text-slate-300 hover:text-amber-300 border border-white/[0.1] text-xs font-bold flex items-center gap-1 transition-all cursor-pointer self-start sm:self-auto"
              >
                <Plus className="w-3.5 h-3.5 text-amber-400" />
                <span>Thêm Thông Số</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {vehicleStats.map((stat, idx) => (
                <div key={idx} className="p-3.5 rounded-xl bg-black/40 border border-white/[0.06] space-y-2.5 relative group">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Ô Thông Số #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDeleteVehicleStat(idx)}
                      className="p-1 rounded-md text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                      title="Xóa thông số này"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1">
                      Tên Nhãn (Dòng xe, Thời gian...)
                    </label>
                    <input
                      type="text"
                      value={stat.label}
                      onChange={(e) => handleUpdateVehicleStat(idx, 'label', e.target.value)}
                      placeholder="Dòng xe / Thời gian..."
                      className="w-full px-2.5 py-1.5 rounded-lg bg-[#111726] border border-white/[0.1] text-white text-xs font-medium focus:border-amber-400"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1">
                      Giá Trị Hiển Thị
                    </label>
                    <input
                      type="text"
                      value={stat.value}
                      onChange={(e) => handleUpdateVehicleStat(idx, 'value', e.target.value)}
                      placeholder="Ví dụ: JAC Sunray VIP / ~3h30 - 3h45"
                      className={`w-full px-2.5 py-1.5 rounded-lg bg-[#111726] border border-white/[0.1] text-xs font-bold focus:border-amber-400 ${
                        stat.highlight ? 'text-amber-400' : 'text-white'
                      }`}
                    />
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <label className="flex items-center gap-1.5 text-[11px] text-slate-300 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={!!stat.highlight}
                        onChange={(e) => handleUpdateVehicleStat(idx, 'highlight', e.target.checked)}
                        className="rounded border-slate-700 text-amber-500 focus:ring-amber-400"
                      />
                      <span>Tô màu vàng nổi bật</span>
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Nút Submit Lưu Toàn Bộ */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-white/[0.06]">
            <p className="text-xs text-slate-400">
              💡 Sau khi bấm <strong className="text-amber-400">Lưu Toàn Bộ Trải Nghiệm Xe</strong>, hình ảnh và thông số mới sẽ lập tức xuất hiện trên trang chủ!
            </p>
            <button
              type="submit"
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs flex items-center justify-center gap-2 transition-all shadow-lg shadow-amber-500/20 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>LƯU TOÀN BỘ TRẢI NGHIỆM XE</span>
            </button>
          </div>
        </form>
      )}

      {/* TAB 4: TIỆN ÍCH XE VIP (FEATURES) */}
      {activeSubTab === 'features' && (
        <div className="p-6 rounded-2xl bg-[#111726] border border-white/[0.08] space-y-4">
          <div className="border-b border-white/[0.06] pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <Armchair className="w-4 h-4 text-amber-400" />
                <span>Danh Sách Tiện Ích Xe VIP (Thêm / Sửa / Xóa)</span>
              </h4>
              <p className="text-xs text-slate-400 mt-1">
                Các điểm nhấn sang trọng của xe JAC Sunray 81H-037.61 hiển thị trên trang chủ
              </p>
            </div>
            <button
              type="button"
              onClick={handleOpenAddFeature}
              className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs flex items-center gap-1.5 transition-all shadow-md shadow-amber-500/20 cursor-pointer self-start sm:self-auto"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Thêm Tiện Ích Mới</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
            {content.features.map((feat) => (
              <div
                key={feat.id}
                className="p-4 rounded-2xl bg-[#090d16] border border-white/[0.08] hover:border-amber-400/40 transition-all flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/15 text-amber-400 border border-amber-500/25">
                      {feat.tag || 'VIP'}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleOpenEditFeature(feat)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
                        title="Chỉnh sửa tiện ích"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteFeature(feat.id, feat.title)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                        title="Xóa tiện ích này"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <h5 className="text-sm font-black text-white">{feat.title}</h5>
                  <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{feat.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: CƯỚC GỬI HÀNG HỎA TỐC (CARGO) */}
      {activeSubTab === 'cargo' && (
        <div className="p-6 rounded-2xl bg-[#111726] border border-white/[0.08] space-y-4">
          <div className="border-b border-white/[0.06] pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <Package className="w-4 h-4 text-emerald-400" />
                <span>Bảng Cước Gửi Hàng & Chuyển Phát Hỏa Tốc (Thêm / Sửa / Xóa)</span>
              </h4>
              <p className="text-xs text-slate-400 mt-1">
                Các gói cước gửi bưu phẩm, nông sản, hồ sơ theo tuyến Quốc Lộ 19
              </p>
            </div>
            <button
              type="button"
              onClick={handleOpenAddCargo}
              className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs flex items-center gap-1.5 transition-all shadow-md shadow-emerald-500/20 cursor-pointer self-start sm:self-auto"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Thêm Gói Cước Hàng</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            {content.cargoRates.map((item) => (
              <div
                key={item.id}
                className="p-5 rounded-2xl bg-[#090d16] border border-white/[0.08] hover:border-emerald-500/30 transition-all flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
                      {item.highlight || 'Hỏa Tốc'}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleOpenEditCargo(item)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
                        title="Chỉnh sửa gói cước"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCargo(item.id, item.type)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                        title="Xóa gói cước"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <h5 className="text-sm font-black text-white">{item.type}</h5>
                  <div className="text-emerald-400 font-black text-base mt-1">{item.price}</div>
                  <div className="text-[11px] text-slate-300 font-semibold mt-1">⏱️ {item.time}</div>
                  <p className="text-xs text-slate-400 mt-2 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: GIỚI THIỆU & THỐNG KÊ (ABOUT) */}
      {activeSubTab === 'about' && (
        <form onSubmit={handleSaveAbout} className="p-6 rounded-2xl bg-[#111726] border border-white/[0.08] space-y-5">
          <div className="border-b border-white/[0.06] pb-3 flex items-center justify-between">
            <div>
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-400" />
                <span>Chỉnh Sửa Giới Thiệu & 4 Chỉ Số Thống Kê Uy Tín</span>
              </h4>
              <p className="text-xs text-slate-400 mt-1">
                Tùy chỉnh số năm kinh nghiệm, số chuyến xe an toàn, đoạn văn cam kết
              </p>
            </div>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs flex items-center gap-1.5 transition-all shadow-md shadow-amber-500/20 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Lưu Mục Giới Thiệu</span>
            </button>
          </div>

          <div className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-300 mb-1">Huy hiệu (Badge)</label>
              <input
                type="text"
                value={aboutBadge}
                onChange={(e) => setAboutBadge(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.1] text-white focus:border-amber-400"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-300 mb-1">Tiêu đề lớn</label>
              <input
                type="text"
                value={aboutTitle}
                onChange={(e) => setAboutTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.1] text-white focus:border-amber-400 font-bold text-sm"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-slate-300 mb-1">Đoạn văn giới thiệu 1</label>
                <textarea
                  rows={3}
                  value={aboutDesc1}
                  onChange={(e) => setAboutDesc1(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.1] text-white focus:border-amber-400 leading-relaxed"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">Đoạn văn giới thiệu 2</label>
                <textarea
                  rows={3}
                  value={aboutDesc2}
                  onChange={(e) => setAboutDesc2(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.1] text-white focus:border-amber-400 leading-relaxed"
                />
              </div>
            </div>

            {/* 4 Thẻ thống kê */}
            <div>
              <label className="block font-bold text-slate-300 mb-2">4 Con Số Thống Kê Uy Tín</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {aboutStats.map((stat) => (
                  <div key={stat.id} className="p-3.5 rounded-xl bg-[#090d16] border border-white/[0.08] space-y-2">
                    <div>
                      <span className="text-[10px] text-slate-400 block">Số hiển thị:</span>
                      <input
                        type="text"
                        value={stat.value}
                        onChange={(e) => handleUpdateStat(stat.id, 'value', e.target.value)}
                        className="w-full px-2 py-1 rounded bg-[#111726] border border-white/[0.1] text-amber-400 font-mono font-black text-sm"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block">Tiêu đề:</span>
                      <input
                        type="text"
                        value={stat.label}
                        onChange={(e) => handleUpdateStat(stat.id, 'label', e.target.value)}
                        className="w-full px-2 py-1 rounded bg-[#111726] border border-white/[0.1] text-white text-xs font-bold"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </form>
      )}

      {/* TAB 6: ĐÁNH GIÁ KHÁCH HÀNG (TESTIMONIALS) */}
      {activeSubTab === 'testimonials' && (
        <div className="p-6 rounded-2xl bg-[#111726] border border-white/[0.08] space-y-4">
          <div className="border-b border-white/[0.06] pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-amber-400" />
                <span>Quản Lý Nhận Xét & Đánh Giá Của Khách Hàng (Thêm / Sửa / Xóa)</span>
              </h4>
              <p className="text-xs text-slate-400 mt-1">
                Tạo uy tín tuyệt đối với khách hàng mới qua những đánh giá thực tế
              </p>
            </div>
            <button
              type="button"
              onClick={handleOpenAddReview}
              className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs flex items-center gap-1.5 transition-all shadow-md shadow-amber-500/20 cursor-pointer self-start sm:self-auto"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Thêm Nhận Xét Mới</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
            {content.testimonials.map((rev) => (
              <div
                key={rev.id}
                className="p-5 rounded-2xl bg-[#090d16] border border-white/[0.08] hover:border-amber-400/40 transition-all flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-1 text-amber-400">
                      {[...Array(rev.rating)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                      ))}
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleOpenEditReview(rev)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
                        title="Chỉnh sửa đánh giá"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteReview(rev.id, rev.name)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                        title="Xóa đánh giá này"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="text-xs font-bold text-white">{rev.name}</div>
                  <div className="text-[11px] text-amber-400 font-semibold">{rev.route}</div>
                  <p className="text-xs text-slate-300 mt-2 leading-relaxed italic">"{rev.content}"</p>
                  <div className="text-[10px] text-slate-500 mt-2">{rev.date}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODAL THÊM / SỬA TIỆN ÍCH XE */}
      {isFeatureModalOpen && (
        <div className="fixed inset-0 z-[10000] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#111726] border border-white/[0.12] rounded-3xl p-6 text-white space-y-4 shadow-2xl">
            <h4 className="text-base font-black text-white">
              {editingFeature ? 'Chỉnh Sửa Tiện Ích Xe' : 'Thêm Tiện Ích Xe Mới'}
            </h4>
            <form onSubmit={handleSaveFeatureModal} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-300 mb-1">Tiêu đề tiện ích *</label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Ghế da massage VIP..."
                  value={featureForm.title}
                  onChange={(e) => setFeatureForm({ ...featureForm, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#090d16] border border-white/[0.1] text-white focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">Mô tả chi tiết *</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Mô tả sự êm ái, tiện lợi cho hành khách..."
                  value={featureForm.desc}
                  onChange={(e) => setFeatureForm({ ...featureForm, desc: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#090d16] border border-white/[0.1] text-white focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">Nhãn thẻ (Tag nhỏ)</label>
                <input
                  type="text"
                  placeholder="Ví dụ: Chuẩn Thương Gia, Độc Quyền..."
                  value={featureForm.tag}
                  onChange={(e) => setFeatureForm({ ...featureForm, tag: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#090d16] border border-white/[0.1] text-white focus:border-amber-400"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/[0.08]">
                <button
                  type="button"
                  onClick={() => setIsFeatureModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-white/[0.08] hover:bg-white/[0.15] text-slate-300 font-bold transition-colors cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black transition-colors cursor-pointer shadow-md shadow-amber-500/20"
                >
                  {editingFeature ? 'Cập Nhật' : 'Thêm Tiện Ích'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL THÊM / SỬA GÓI CƯỚC HÀNG */}
      {isCargoModalOpen && (
        <div className="fixed inset-0 z-[10000] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#111726] border border-white/[0.12] rounded-3xl p-6 text-white space-y-4 shadow-2xl">
            <h4 className="text-base font-black text-white">
              {editingCargo ? 'Chỉnh Sửa Gói Cước Hàng' : 'Thêm Gói Cước Hàng Mới'}
            </h4>
            <form onSubmit={handleSaveCargoModal} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-300 mb-1">Loại hàng hóa tiếp nhận *</label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Tài liệu, hồ sơ hỏa tốc..."
                  value={cargoForm.type}
                  onChange={(e) => setCargoForm({ ...cargoForm, type: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#090d16] border border-white/[0.1] text-white focus:border-amber-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-slate-300 mb-1">Mức giá cước *</label>
                  <input
                    type="text"
                    required
                    placeholder="Từ 50.000đ"
                    value={cargoForm.price}
                    onChange={(e) => setCargoForm({ ...cargoForm, price: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#090d16] border border-white/[0.1] text-white focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-300 mb-1">Thời gian giao</label>
                  <input
                    type="text"
                    placeholder="Giao trong 3 - 4 tiếng"
                    value={cargoForm.time}
                    onChange={(e) => setCargoForm({ ...cargoForm, time: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#090d16] border border-white/[0.1] text-white focus:border-amber-400"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">Mô tả bảo quản hàng</label>
                <textarea
                  rows={2}
                  placeholder="Chống thấm nước, niêm phong cẩn thận..."
                  value={cargoForm.desc}
                  onChange={(e) => setCargoForm({ ...cargoForm, desc: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#090d16] border border-white/[0.1] text-white focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">Nhãn thẻ nổi bật</label>
                <input
                  type="text"
                  placeholder="Hỏa Tốc / Phổ Biến Nhất..."
                  value={cargoForm.highlight}
                  onChange={(e) => setCargoForm({ ...cargoForm, highlight: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#090d16] border border-white/[0.1] text-white focus:border-amber-400"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/[0.08]">
                <button
                  type="button"
                  onClick={() => setIsCargoModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-white/[0.08] hover:bg-white/[0.15] text-slate-300 font-bold transition-colors cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black transition-colors cursor-pointer shadow-md shadow-emerald-500/20"
                >
                  {editingCargo ? 'Cập Nhật' : 'Thêm Gói Cước'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL THÊM / SỬA ĐÁNH GIÁ KHÁCH HÀNG */}
      {isReviewModalOpen && (
        <div className="fixed inset-0 z-[10000] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#111726] border border-white/[0.12] rounded-3xl p-6 text-white space-y-4 shadow-2xl">
            <h4 className="text-base font-black text-white">
              {editingReview ? 'Chỉnh Sửa Đánh Giá Khách' : 'Thêm Đánh Giá Khách Hàng Mới'}
            </h4>
            <form onSubmit={handleSaveReviewModal} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-300 mb-1">Họ và tên hành khách *</label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Anh Trần Tuấn Hùng..."
                  value={reviewForm.name}
                  onChange={(e) => setReviewForm({ ...reviewForm, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#090d16] border border-white/[0.1] text-white focus:border-amber-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-slate-300 mb-1">Tuyến đường đã đi</label>
                  <input
                    type="text"
                    placeholder="Tuyến Ia Grai ⇄ Bình Định"
                    value={reviewForm.route}
                    onChange={(e) => setReviewForm({ ...reviewForm, route: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#090d16] border border-white/[0.1] text-white focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-300 mb-1">Số sao (1 - 5)</label>
                  <select
                    value={reviewForm.rating}
                    onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-[#090d16] border border-white/[0.1] text-white focus:border-amber-400 cursor-pointer"
                  >
                    <option value={5}>⭐⭐⭐⭐⭐ (5 Sao - Tuyệt vời)</option>
                    <option value={4}>⭐⭐⭐⭐ (4 Sao - Tốt)</option>
                    <option value={3}>⭐⭐⭐ (3 Sao)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">Nội dung nhận xét *</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Cảm nhận về độ êm của xe, bác tài nhiệt tình..."
                  value={reviewForm.content}
                  onChange={(e) => setReviewForm({ ...reviewForm, content: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#090d16] border border-white/[0.1] text-white focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">Thời gian đánh giá</label>
                <input
                  type="text"
                  placeholder="Ví dụ: Tháng 2/2025"
                  value={reviewForm.date}
                  onChange={(e) => setReviewForm({ ...reviewForm, date: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#090d16] border border-white/[0.1] text-white focus:border-amber-400"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/[0.08]">
                <button
                  type="button"
                  onClick={() => setIsReviewModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-white/[0.08] hover:bg-white/[0.15] text-slate-300 font-bold transition-colors cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black transition-colors cursor-pointer shadow-md shadow-amber-500/20"
                >
                  {editingReview ? 'Cập Nhật' : 'Thêm Nhận Xét'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
