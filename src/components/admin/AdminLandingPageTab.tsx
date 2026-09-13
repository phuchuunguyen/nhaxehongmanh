import React, { useState, useEffect } from 'react';
import {
  LandingContent,
  LandingFeatureItem,
  LandingCargoRate,
  LandingReviewItem,
  SectionVisibility,
} from '../../types';
import {
  landingContentService,
  DEFAULT_LANDING_CONTENT,
} from '../../services/landingContentService';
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
} from 'lucide-react';

export const AdminLandingPageTab: React.FC = () => {
  const [content, setContent] = useState<LandingContent>(landingContentService.getContent());
  const [activeSubTab, setActiveSubTab] = useState<'visibility' | 'hero' | 'features' | 'cargo' | 'about' | 'testimonials'>('visibility');
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Form states
  // Hero
  const [heroBadge, setHeroBadge] = useState('');
  const [heroHeading, setHeroHeading] = useState('');
  const [heroSubHeading, setHeroSubHeading] = useState('');
  const [heroTags, setHeroTags] = useState<string[]>([]);
  const [newTagInput, setNewTagInput] = useState('');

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
          { id: 'hero', label: '2. Banner Hero & Khẩu Hiệu', icon: Type },
          { id: 'features', label: `3. Tiện Ích Xe (${content.features.length})`, icon: Armchair },
          { id: 'cargo', label: `4. Cước Gửi Hàng (${content.cargoRates.length})`, icon: Package },
          { id: 'about', label: '5. Giới Thiệu & Thống Kê', icon: Award },
          { id: 'testimonials', label: `6. Đánh Giá Khách (${content.testimonials.length})`, icon: MessageSquare },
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
          </div>
        </form>
      )}

      {/* TAB 3: TIỆN ÍCH XE VIP (FEATURES) */}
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
