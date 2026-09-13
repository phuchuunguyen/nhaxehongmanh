import React, { useState, useEffect, useRef } from 'react';
import { GalleryImage, ImageCategory, AdminUser } from '../../types';
import { galleryService } from '../../services/galleryService';
import { isSupabaseConfigured, GALLERY_BUCKET } from '../../lib/supabase';
import {
  UploadCloud,
  Trash2,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
  Eye,
  LogOut,
  ExternalLink,
  Search,
  Tag,
  RefreshCw,
  FolderSync,
  Database,
  Bus,
  Sparkles,
  Info,
  X,
  Pencil,
  Check,
  Settings,
  Navigation,
  MapPin,
  Clock,
} from 'lucide-react';
import { AdminRoutesTab } from './AdminRoutesTab';
import { AdminStopsTab } from './AdminStopsTab';
import { AdminSettingsTab } from './AdminSettingsTab';
import { AdminBookingsTab } from './AdminBookingsTab';
import { AdminLandingPageTab } from './AdminLandingPageTab';
import { AdminSeoAuditor } from './AdminSeoAuditor';
import { AdminSeoAlertBar } from './AdminSeoAlertBar';
import { bookingService } from '../../services/bookingService';
import { configService } from '../../services/configService';
import { seoAuditService } from '../../services/seoAuditService';
import { AdminSeatsTab } from './AdminSeatsTab';
import { Ticket, Layers, Globe, Armchair } from 'lucide-react';

interface AdminDashboardProps {
  user: AdminUser;
  onLogout: () => void;
  onBackToLanding: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  user,
  onLogout,
  onBackToLanding,
}) => {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<ImageCategory>('all');
  const [activeTab, setActiveTab] = useState<'bookings' | 'landing-page' | 'routes' | 'stops' | 'seats' | 'settings' | 'seo' | 'gallery' | 'database'>('bookings');
  const [pendingBookingsCount, setPendingBookingsCount] = useState(0);
  const [seoErrorsCount, setSeoErrorsCount] = useState(() => seoAuditService.runAudit().errorCount);
  const [seoWarningsCount, setSeoWarningsCount] = useState(() => seoAuditService.runAudit().warningCount);

  useEffect(() => {
    const unsub = bookingService.subscribe((list) => {
      setPendingBookingsCount(list.filter((b) => b.status === 'pending').length);
    });
    return () => unsub();
  }, []);

  const [config, setConfig] = useState(() => configService.getConfig());

  useEffect(() => {
    const unsub = configService.subscribe((updated) => {
      setConfig(updated);
      const report = seoAuditService.runAudit();
      setSeoErrorsCount(report.errorCount);
      setSeoWarningsCount(report.warningCount);
    });
    return () => unsub();
  }, []);

  // Form upload state
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadCaption, setUploadCaption] = useState('');
  const [uploadCategory, setUploadCategory] = useState<GalleryImage['category']>('fleet');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Delete modal state
  const [imageToDelete, setImageToDelete] = useState<GalleryImage | null>(null);

  // Edit modal state (Chỉnh sửa hình ảnh và nội dung)
  const [imageToEdit, setImageToEdit] = useState<GalleryImage | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editCaption, setEditCaption] = useState('');
  const [editCategory, setEditCategory] = useState<GalleryImage['category']>('fleet');
  const [editIsFeatured, setEditIsFeatured] = useState(false);
  const [editSelectedFile, setEditSelectedFile] = useState<File | null>(null);
  const [editFilePreview, setEditFilePreview] = useState<string | null>(null);
  const [editCustomUrl, setEditCustomUrl] = useState('');
  const [isEditDragging, setIsEditDragging] = useState(false);
  const [isEditSubmitting, setIsEditSubmitting] = useState(false);
  const [editErrorMessage, setEditErrorMessage] = useState('');

  // File input refs
  const fileInputRef = useRef<HTMLInputElement>(null);
  const editFileInputRef = useRef<HTMLInputElement>(null);

  // Load danh sách ảnh ban đầu & đăng ký realtime
  useEffect(() => {
    let isMounted = true;
    async function loadData() {
      try {
        setLoading(true);
        const data = await galleryService.getAllImages();
        if (isMounted) setImages(data);
      } catch (err) {
        console.error('Lỗi tải danh sách ảnh:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadData();

    const unsubscribe = galleryService.subscribe((updated) => {
      setImages(updated);
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  // Xử lý chọn file ảnh
  const handleFileChange = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setErrorMessage('Vui lòng chỉ chọn tệp hình ảnh (PNG, JPG, WEBP, JPEG).');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setErrorMessage('Kích thước ảnh tối đa là 10MB.');
      return;
    }

    setErrorMessage('');
    setSelectedFile(file);

    // Tạo preview
    const reader = new FileReader();
    reader.onload = () => {
      setFilePreview(reader.result as string);
    };
    reader.readAsDataURL(file);

    // Tự động điền tiêu đề nếu chưa có
    if (!uploadTitle) {
      const defaultName = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
      setUploadTitle(defaultName.charAt(0).toUpperCase() + defaultName.slice(1));
    }
  };

  // Drag and drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  // Submit upload form
  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setErrorMessage('Vui lòng chọn hoặc kéo thả một hình ảnh để tải lên.');
      return;
    }
    if (!uploadTitle.trim()) {
      setErrorMessage('Vui lòng nhập tiêu đề cho hình ảnh.');
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMessage('');
      setSuccessMessage('');

      await galleryService.addImage(selectedFile, {
        title: uploadTitle.trim(),
        caption: uploadCaption.trim(),
        category: uploadCategory,
      });

      setSuccessMessage('Đã tải hình ảnh thành công! Hình ảnh đã hiển thị trực tiếp trên Landing Page.');
      
      // Reset form
      setSelectedFile(null);
      setFilePreview(null);
      setUploadTitle('');
      setUploadCaption('');
      if (fileInputRef.current) fileInputRef.current.value = '';

      // Tự động ẩn thông báo sau 4 giây
      setTimeout(() => setSuccessMessage(''), 4000);
    } catch (err) {
      console.error('Lỗi khi tải ảnh lên:', err);
      setErrorMessage('Có lỗi xảy ra khi tải ảnh lên. Vui lòng thử lại.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Xác nhận xóa ảnh
  const handleConfirmDelete = async () => {
    if (!imageToDelete) return;
    try {
      await galleryService.deleteImage(imageToDelete.id);
      setImageToDelete(null);
      setSuccessMessage('Đã gỡ bỏ hình ảnh thành công khỏi Landing Page.');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      console.error('Lỗi khi xóa ảnh:', err);
      setErrorMessage('Không thể xóa ảnh. Vui lòng thử lại.');
    }
  };

  // Mở modal sửa ảnh
  const handleOpenEditModal = (img: GalleryImage) => {
    setImageToEdit(img);
    setEditTitle(img.title);
    setEditCaption(img.caption || '');
    setEditCategory(img.category);
    setEditIsFeatured(Boolean(img.isFeatured));
    setEditSelectedFile(null);
    setEditFilePreview(null);
    setEditCustomUrl(img.url);
    setEditErrorMessage('');
  };

  // Đóng modal sửa ảnh
  const handleCloseEditModal = () => {
    setImageToEdit(null);
    setEditSelectedFile(null);
    setEditFilePreview(null);
    setEditErrorMessage('');
    if (editFileInputRef.current) editFileInputRef.current.value = '';
  };

  // Xử lý khi chọn file ảnh mới trong modal sửa
  const handleEditFileChange = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setEditErrorMessage('Vui lòng chỉ chọn tệp hình ảnh (PNG, JPG, WEBP, JPEG, SVG).');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setEditErrorMessage('Kích thước ảnh tối đa là 10MB.');
      return;
    }

    setEditErrorMessage('');
    setEditSelectedFile(file);

    const reader = new FileReader();
    reader.onload = () => {
      setEditFilePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  // Drag & drop handlers cho modal sửa
  const handleEditDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsEditDragging(true);
  };

  const handleEditDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsEditDragging(false);
  };

  const handleEditDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsEditDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleEditFileChange(e.dataTransfer.files[0]);
    }
  };

  // Submit form chỉnh sửa hình ảnh & nội dung
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageToEdit) return;

    if (!editTitle.trim()) {
      setEditErrorMessage('Vui lòng nhập tiêu đề cho hình ảnh.');
      return;
    }

    try {
      setIsEditSubmitting(true);
      setEditErrorMessage('');

      await galleryService.updateImage(imageToEdit.id, {
        title: editTitle.trim(),
        caption: editCaption.trim(),
        category: editCategory,
        isFeatured: editIsFeatured,
        newFile: editSelectedFile,
        customUrl: editCustomUrl.trim() || undefined,
      });

      setSuccessMessage(`Đã cập nhật hình ảnh "${editTitle.trim()}" thành công! Dữ liệu được đồng bộ ngay lập tức.`);
      handleCloseEditModal();
      setTimeout(() => setSuccessMessage(''), 4000);
    } catch (err) {
      console.error('Lỗi khi cập nhật ảnh:', err);
      setEditErrorMessage('Có lỗi xảy ra khi cập nhật hình ảnh. Vui lòng thử lại.');
    } finally {
      setIsEditSubmitting(false);
    }
  };

  // Khôi phục dữ liệu mẫu gốc
  const handleResetDefaults = async () => {
    if (window.confirm('Bạn có chắc muốn khôi phục danh sách ảnh về bộ ảnh mẫu gốc của Nhà xe Hồng Mạnh?')) {
      await galleryService.resetToDefaults();
      setSuccessMessage('Đã khôi phục dữ liệu ảnh mẫu thành công.');
      setTimeout(() => setSuccessMessage(''), 3000);
    }
  };

  // Lọc danh sách ảnh quản lý
  const filteredImages = images.filter((img) => {
    const matchesCategory = filterCategory === 'all' || img.category === filterCategory;
    const matchesQuery = searchQuery === '' || 
      img.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (img.caption && img.caption.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesQuery;
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Top Header Admin Bar */}
      <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-30 px-4 sm:px-6 lg:px-8 py-3.5 shadow-md">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          
          {/* Logo & Info */}
          <div className="flex items-center gap-3">
            {config.showLogo !== false && config.logoUrl ? (
              <div className="w-10 h-10 rounded-full border border-amber-400/60 overflow-hidden shadow-md shrink-0 bg-slate-900 p-0.5">
                <img 
                  src={config.logoUrl} 
                  alt={`Logo ${config.brandName}`} 
                  className="w-full h-full object-cover rounded-full" 
                  onError={(e) => {
                    e.currentTarget.src = '/images/logo-hong-manh.png';
                  }}
                />
              </div>
            ) : (
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 via-amber-500 to-orange-500 flex items-center justify-center text-slate-950 font-black shadow-md shrink-0">
                <Bus className="w-5 h-5 stroke-[2.5]" />
              </div>
            )}
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-black text-white tracking-tight uppercase">{config.brandName} ADMIN</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  Hệ Thống Trực Tuyến
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block">
                Xin chào, <strong className="text-amber-400">{user.name}</strong> ({user.username})
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center space-x-3">
            <button
              id="admin-btn-back-to-landing"
              onClick={onBackToLanding}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 border border-slate-700 text-xs font-bold transition-all shadow-sm cursor-pointer"
              title="Mở Landing Page để xem thay đổi ngay"
            >
              <ExternalLink className="w-4 h-4" />
              <span className="hidden sm:inline">Xem Landing Page</span>
            </button>

            <button
              id="admin-btn-logout"
              onClick={onLogout}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 text-xs font-semibold transition-all cursor-pointer"
              title="Đăng xuất khỏi hệ thống"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Đăng xuất</span>
            </button>
          </div>

        </div>
      </header>

      {/* Main Content Dashboard */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        
        {/* Thanh Cảnh Báo & Kiểm Tra SEO Tự Động */}
        <AdminSeoAlertBar onOpenSeoTab={() => setActiveTab('seo')} />

        {/* Navigation Tabs */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between border-b border-slate-800 pb-4 gap-4">
          <div className="flex flex-wrap gap-2">
            <button
              id="admin-tab-bookings"
              onClick={() => setActiveTab('bookings')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeTab === 'bookings'
                  ? 'bg-amber-400 text-slate-950 shadow-lg shadow-amber-500/20'
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              <Ticket className="w-4 h-4" />
              <span>Đơn Đặt Vé</span>
              {pendingBookingsCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full text-[10px] font-black bg-red-500 text-white animate-pulse">
                  {pendingBookingsCount}
                </span>
              )}
            </button>

            <button
              id="admin-tab-landing-page"
              onClick={() => setActiveTab('landing-page')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeTab === 'landing-page'
                  ? 'bg-amber-400 text-slate-950 shadow-lg shadow-amber-500/20 font-black'
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              <Layers className="w-4 h-4 text-amber-500" />
              <span>Nội Dung Landing Page</span>
            </button>

            <button
              id="admin-tab-routes"
              onClick={() => setActiveTab('routes')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeTab === 'routes'
                  ? 'bg-amber-400 text-slate-950 shadow-lg shadow-amber-500/20'
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              <Bus className="w-4 h-4" />
              <span>Tuyến Xe & Giá Vé</span>
            </button>

            <button
              id="admin-tab-stops"
              onClick={() => setActiveTab('stops')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeTab === 'stops'
                  ? 'bg-amber-400 text-slate-950 shadow-lg shadow-amber-500/20'
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              <Navigation className="w-4 h-4" />
              <span>Điểm Dừng QL19</span>
            </button>

            <button
              id="admin-tab-seats"
              onClick={() => setActiveTab('seats')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeTab === 'seats'
                  ? 'bg-amber-400 text-slate-950 shadow-lg shadow-amber-500/20 font-black'
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              <Armchair className="w-4 h-4" />
              <span>Sơ Đồ Ghế (16 Chỗ)</span>
            </button>

            <button
              id="admin-tab-settings"
              onClick={() => setActiveTab('settings')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeTab === 'settings'
                  ? 'bg-amber-400 text-slate-950 shadow-lg shadow-amber-500/20'
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              <Settings className="w-4 h-4" />
              <span>Cài Đặt Toàn Diện</span>
            </button>

            <button
              id="admin-tab-seo"
              onClick={() => setActiveTab('seo')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeTab === 'seo'
                  ? 'bg-amber-400 text-slate-950 shadow-lg shadow-amber-500/20 font-black'
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              <Globe className="w-4 h-4" />
              <span>Kiểm Tra SEO & Meta</span>
              {seoErrorsCount > 0 ? (
                <span className="px-1.5 py-0.2 rounded-full text-[10px] font-black bg-rose-500 text-white animate-pulse">
                  {seoErrorsCount} lỗi
                </span>
              ) : seoWarningsCount > 0 ? (
                <span className="w-2 h-2 rounded-full bg-amber-400" />
              ) : (
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
              )}
            </button>

            <button
              id="admin-tab-gallery"
              onClick={() => setActiveTab('gallery')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeTab === 'gallery'
                  ? 'bg-amber-400 text-slate-950 shadow-lg shadow-amber-500/20'
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              <ImageIcon className="w-4 h-4" />
              <span>Thư Viện Ảnh ({images.length})</span>
            </button>

            <button
              id="admin-tab-database"
              onClick={() => setActiveTab('database')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeTab === 'database'
                  ? 'bg-amber-400 text-slate-950 shadow-lg shadow-amber-500/20'
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              <Database className="w-4 h-4" />
              <span>Database / Storage</span>
              {isSupabaseConfigured && (
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              )}
            </button>
          </div>

          {activeTab === 'gallery' && (
            <button
              onClick={handleResetDefaults}
              className="text-xs text-slate-400 hover:text-amber-400 flex items-center gap-1.5 transition-colors cursor-pointer self-start lg:self-auto"
              title="Đặt lại các ảnh mẫu ban đầu"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Khôi phục ảnh mẫu</span>
            </button>
          )}
        </div>

        {/* TAB NỘI DUNG ĐƠN ĐẶT VÉ & TELEGRAM */}
        {activeTab === 'bookings' && <AdminBookingsTab />}

        {/* TAB QUẢN TRỊ NỘI DUNG & GIAO DIỆN LANDING PAGE */}
        {activeTab === 'landing-page' && (
          <AdminLandingPageTab onNavigateToSettings={() => setActiveTab('settings')} />
        )}

        {/* TAB NỘI DUNG TUYẾN XE */}
        {activeTab === 'routes' && <AdminRoutesTab />}

        {/* TAB NỘI DUNG ĐIỂM DỪNG QL19 */}
        {activeTab === 'stops' && <AdminStopsTab />}

        {/* TAB QUẢN TRỊ SƠ ĐỒ GHẾ XE 16 CHỖ */}
        {activeTab === 'seats' && <AdminSeatsTab />}

        {/* TAB NỘI DUNG CÀI ĐẶT TOÀN DIỆN */}
        {activeTab === 'settings' && <AdminSettingsTab />}

        {/* TAB KIỂM TRA SEO & META TAGS */}
        {activeTab === 'seo' && (
          <AdminSeoAuditor onNavigateToSettings={() => setActiveTab('settings')} />
        )}

        {/* Thông báo Thành công / Thất bại */}
        {successMessage && (
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between text-xs sm:text-sm text-emerald-400 animate-in fade-in duration-200">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span>{successMessage}</span>
            </div>
            <button onClick={() => setSuccessMessage('')} className="text-emerald-400/80 hover:text-emerald-300">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {errorMessage && (
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center justify-between text-xs sm:text-sm text-red-400 animate-in fade-in duration-200">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{errorMessage}</span>
            </div>
            <button onClick={() => setErrorMessage('')} className="text-red-400/80 hover:text-red-300">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* TAB 1: Quản lý & Upload Hình ảnh */}
        {activeTab === 'gallery' && (
          <div className="space-y-10">
            
            {/* KHU VỰC UPLOAD HÌNH ẢNH MỚI (Drag & Drop + Input Form) */}
            <section className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl">
              <div className="mb-6">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <UploadCloud className="w-5 h-5 text-amber-400" />
                  <span>Tải Hình Ảnh Mới Lên Hệ Thống</span>
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Kéo thả file ảnh hoặc nhấn vào ô bên dưới để chọn ảnh từ máy tính / điện thoại. Hình ảnh sẽ được hiển thị ngay lập tức trên Landing Page.
                </p>
              </div>

              <form onSubmit={handleUploadSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Khu vực Kéo thả (Dropzone) */}
                <div className="lg:col-span-5 flex flex-col">
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`relative flex-1 min-h-[220px] rounded-2xl border-2 border-dashed transition-all flex flex-col items-center justify-center p-6 text-center cursor-pointer overflow-hidden ${
                      isDragging
                        ? 'border-amber-400 bg-amber-500/10 scale-[1.01]'
                        : filePreview
                        ? 'border-emerald-500/50 bg-slate-950/80'
                        : 'border-slate-700 bg-slate-950/60 hover:border-amber-400/60 hover:bg-slate-950'
                    }`}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          handleFileChange(e.target.files[0]);
                        }
                      }}
                    />

                    {filePreview ? (
                      /* Preview ảnh đã chọn */
                      <div className="relative w-full h-full min-h-[190px] flex items-center justify-center">
                        <img
                          src={filePreview}
                          alt="Ảnh xem trước"
                          className="max-h-[200px] w-auto max-w-full object-contain rounded-xl shadow-lg"
                        />
                        <div className="absolute inset-0 bg-slate-950/40 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center rounded-xl">
                          <span className="text-xs font-bold text-white bg-slate-900/90 px-3 py-1.5 rounded-lg border border-slate-700">
                            Nhấn để thay đổi ảnh
                          </span>
                        </div>
                      </div>
                    ) : (
                      /* Hướng dẫn kéo thả */
                      <div className="space-y-3">
                        <div className="w-12 h-12 rounded-2xl bg-amber-500/15 text-amber-400 flex items-center justify-center mx-auto">
                          <UploadCloud className="w-6 h-6" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-white">
                            Kéo thả ảnh vào đây, hoặc <span className="text-amber-400 underline">chọn từ thiết bị</span>
                          </p>
                          <p className="text-xs text-slate-500 mt-1">
                            Hỗ trợ JPG, PNG, WEBP tối đa 10MB
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {selectedFile && (
                    <div className="mt-2 flex items-center justify-between text-xs text-slate-400 px-1">
                      <span className="truncate max-w-[200px] text-slate-300 font-mono">
                        {selectedFile.name} ({(selectedFile.size / (1024 * 1024)).toFixed(2)} MB)
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedFile(null);
                          setFilePreview(null);
                          if (fileInputRef.current) fileInputRef.current.value = '';
                        }}
                        className="text-red-400 hover:text-red-300 underline cursor-pointer"
                      >
                        Hủy chọn
                      </button>
                    </div>
                  )}
                </div>

                {/* Các ô nhập thông tin metadata của ảnh */}
                <div className="lg:col-span-7 space-y-4">
                  {/* Tiêu đề */}
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5 uppercase tracking-wider">
                      Tiêu đề hình ảnh <span className="text-red-400">*</span>
                    </label>
                    <input
                      id="input-upload-title"
                      type="text"
                      required
                      placeholder="Ví dụ: Dàn xe Limousine Cung Điện Di Động mới 2025"
                      value={uploadTitle}
                      onChange={(e) => setUploadTitle(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all placeholder-slate-500"
                    />
                  </div>

                  {/* Danh mục */}
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5 uppercase tracking-wider">
                      Phân loại danh mục <span className="text-red-400">*</span>
                    </label>
                    <select
                      id="select-upload-category"
                      value={uploadCategory}
                      onChange={(e) => setUploadCategory(e.target.value as GalleryImage['category'])}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all"
                    >
                      <option value="fleet">Dàn Xe Limousine (Ngoại thất, xe xuất bến)</option>
                      <option value="interior">Nội Thất & Tiện Nghi (Giường massage, TV, ánh sao)</option>
                      <option value="journey">Hành Trình Chuyến Đi (Hành khách, tài xế, cung đường)</option>
                      <option value="station">Phòng Chờ & Trạm Dừng Nghỉ</option>
                    </select>
                  </div>

                  {/* Chú thích ảnh (Caption) */}
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5 uppercase tracking-wider">
                      Chú thích hình ảnh (Caption)
                    </label>
                    <textarea
                      id="textarea-upload-caption"
                      rows={3}
                      placeholder="Mô tả chi tiết về bức ảnh (ví dụ: Xe chạy tuyến Hà Nội - Nam Định, khởi hành hàng ngày...)"
                      value={uploadCaption}
                      onChange={(e) => setUploadCaption(e.target.value)}
                      className="w-full px-4 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all placeholder-slate-500 resize-none"
                    />
                  </div>

                  {/* Nút Submit */}
                  <div className="pt-2">
                    <button
                      id="btn-submit-upload"
                      type="submit"
                      disabled={isSubmitting || !selectedFile}
                      className="w-full sm:w-auto px-7 py-3 rounded-xl font-bold text-sm text-slate-950 bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 shadow-xl shadow-amber-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isSubmitting ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                          <span>Đang lưu trữ & cập nhật...</span>
                        </>
                      ) : (
                        <>
                          <UploadCloud className="w-4 h-4 text-slate-950" />
                          <span>Lưu Hình Ảnh Lên Hệ Thống</span>
                        </>
                      )}
                    </button>
                  </div>

                </div>

              </form>
            </section>

            {/* DANH SÁCH QUẢN LÝ HÌNH ẢNH HIỆN CÓ (Có nút Xóa & Tìm kiếm) */}
            <section className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl">
              
              {/* Header danh sách & Thanh tìm kiếm / lọc */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <ImageIcon className="w-5 h-5 text-amber-400" />
                    <span>Danh Sách Hình Ảnh Trong Thư Viện ({filteredImages.length})</span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Quản lý các ảnh đang hiển thị công khai trên website. Bấm "Sửa" để thay đổi hình ảnh & nội dung, bấm "Xóa" để gỡ bỏ tức thì.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {/* Ô tìm kiếm */}
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                    <input
                      type="text"
                      placeholder="Tìm theo tên ảnh..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-9 pr-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white focus:outline-none focus:ring-1 focus:ring-amber-500 w-48 sm:w-56"
                    />
                  </div>

                  {/* Lọc danh mục */}
                  <select
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value as ImageCategory)}
                    className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white focus:outline-none focus:ring-1 focus:ring-amber-500"
                  >
                    <option value="all">Tất cả danh mục</option>
                    <option value="fleet">Dàn Xe</option>
                    <option value="interior">Nội Thất</option>
                    <option value="journey">Hành Trình</option>
                    <option value="station">Phòng Chờ</option>
                  </select>
                </div>
              </div>

              {/* Grid các ảnh đang hiển thị */}
              {loading ? (
                <div className="text-center py-16">
                  <RefreshCw className="w-8 h-8 text-amber-400 animate-spin mx-auto mb-2" />
                  <span className="text-xs text-slate-400">Đang đồng bộ dữ liệu ảnh...</span>
                </div>
              ) : filteredImages.length === 0 ? (
                <div className="text-center py-12 bg-slate-950/50 rounded-2xl border border-slate-800">
                  <ImageIcon className="w-10 h-10 text-slate-600 mx-auto mb-2" />
                  <p className="text-sm text-slate-400">Không tìm thấy hình ảnh nào phù hợp.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                  {filteredImages.map((img) => (
                    <div
                      key={img.id}
                      className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden flex flex-col justify-between group hover:border-slate-700 transition-all shadow-md"
                    >
                      <div>
                        {/* Ảnh thumbnail */}
                        <div className="relative aspect-[16/10] overflow-hidden bg-slate-900">
                          <img
                            src={img.url}
                            alt={img.title}
                            onError={(e) => {
                              const target = e.currentTarget;
                              if (!target.src.includes('xe-hong-manh-duoi-81H03761.svg')) {
                                target.src = '/images/xe-hong-manh-duoi-81H03761.svg';
                              }
                            }}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <div className="absolute top-2 left-2 flex flex-col gap-1">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-950/80 backdrop-blur-md text-amber-400 border border-slate-700">
                              {img.category === 'fleet' && 'Dàn Xe'}
                              {img.category === 'interior' && 'Nội Thất'}
                              {img.category === 'journey' && 'Hành Trình'}
                              {img.category === 'station' && 'Trạm Dừng & Ẩm Thực'}
                            </span>
                            {img.isFeatured && (
                              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-amber-500 text-slate-950 flex items-center gap-1 w-max shadow-sm">
                                <Sparkles className="w-2.5 h-2.5" />
                                <span>Nổi bật</span>
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Tiêu đề & Caption */}
                        <div className="p-3.5 space-y-1">
                          <h4 className="text-xs font-bold text-white line-clamp-1 group-hover:text-amber-400 transition-colors">
                            {img.title}
                          </h4>
                          {img.caption && (
                            <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">
                              {img.caption}
                            </p>
                          )}
                          <div className="text-[10px] text-slate-500 pt-1">
                            Ngày tải: {new Date(img.createdAt).toLocaleDateString('vi-VN')}
                          </div>
                        </div>
                      </div>

                      {/* Nút Xem gốc, Sửa & Xóa */}
                      <div className="p-3 pt-2 border-t border-slate-900 flex items-center justify-between gap-1.5 mt-2">
                        <a
                          href={img.url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[11px] text-slate-400 hover:text-amber-400 flex items-center gap-1 transition-colors"
                          title="Mở ảnh gốc trong tab mới"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Gốc</span>
                        </a>

                        <div className="flex items-center gap-1.5">
                          <button
                            id={`btn-edit-img-${img.id}`}
                            onClick={() => handleOpenEditModal(img)}
                            className="px-2.5 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 text-xs font-semibold transition-colors flex items-center gap-1 cursor-pointer"
                            title="Chỉnh sửa hình ảnh và nội dung này"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            <span>Sửa</span>
                          </button>

                          <button
                            id={`btn-delete-img-${img.id}`}
                            onClick={() => setImageToDelete(img)}
                            className="px-2.5 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 text-xs font-semibold transition-colors flex items-center gap-1 cursor-pointer"
                            title="Xóa hình ảnh này khỏi Landing Page"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Xóa</span>
                          </button>
                        </div>
                      </div>

                    </div>
                  ))}
                </div>
              )}

            </section>

          </div>
        )}

        {/* TAB 2: Cấu hình Database & Storage (Supabase / Firebase) */}
        {activeTab === 'database' && (
          <div className="space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Database className="w-5 h-5 text-amber-400" />
                    <span>Cấu Hình BaaS (Supabase / Firebase)</span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Hệ thống đang hỗ trợ cả 2 chế độ: Lưu trữ cục bộ siêu tốc (Local Persistence) và Đám mây Cloud (Supabase / Firebase).
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-slate-300 flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full ${isSupabaseConfigured ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                    <span>{isSupabaseConfigured ? 'Supabase: Đã kết nối' : 'Đang dùng Local Persistent Storage'}</span>
                  </span>
                </div>
              </div>

              {/* Trạng thái hiện tại */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800">
                  <span className="text-xs text-slate-500 block">Trạng thái Storage</span>
                  <span className="text-sm font-bold text-white mt-1 block">
                    {isSupabaseConfigured ? `Cloud Bucket: ${GALLERY_BUCKET}` : 'Trình duyệt LocalStorage & Base64'}
                  </span>
                  <span className="text-[11px] text-emerald-400 mt-1 block">Hoạt động trơn tru 100%</span>
                </div>

                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800">
                  <span className="text-xs text-slate-500 block">Tổng số ảnh hiện hành</span>
                  <span className="text-2xl font-black text-amber-400 mt-1 block">
                    {images.length} <span className="text-xs font-normal text-slate-400">bức ảnh</span>
                  </span>
                </div>

                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800">
                  <span className="text-xs text-slate-500 block">Quyền hạn truy cập</span>
                  <span className="text-sm font-bold text-white mt-1 block">
                    Vai trò: {user.role.toUpperCase()} ({user.name})
                  </span>
                  <span className="text-[11px] text-slate-400 mt-1 block">Toàn quyền thêm, sửa, xóa ảnh</span>
                </div>
              </div>

              {/* Hướng dẫn kết nối Supabase Cloud */}
              <div className="space-y-3 pt-2">
                <h4 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <Info className="w-4 h-4 text-amber-400" />
                  <span>Hướng Dẫn Chuyển Đổi Sang Supabase Cloud Khi Deploy Thực Tế</span>
                </h4>
                
                <p className="text-xs text-slate-300 leading-relaxed">
                  Để kết nối với tài khoản Supabase của quý công ty, bạn chỉ cần tạo file <code className="text-amber-300 font-mono bg-slate-950 px-1.5 py-0.5 rounded">.env</code> hoặc cấu hình Environment Variables với 2 biến sau:
                </p>

                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-amber-300 space-y-1">
                  <div>VITE_SUPABASE_URL="https://your-project-ref.supabase.co"</div>
                  <div>VITE_SUPABASE_ANON_KEY="your-supabase-anon-public-key"</div>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed pt-2">
                  Đoạn lệnh SQL tạo bảng <code className="text-amber-300 font-mono bg-slate-950 px-1.5 py-0.5 rounded">gallery_images</code> và chính sách RLS đã được viết sẵn trong file <code className="text-amber-300 font-mono bg-slate-950 px-1.5 py-0.5 rounded">src/lib/supabase.ts</code>.
                </p>
              </div>

            </div>
          </div>
        )}

      </main>

      {/* Modal Chỉnh Sửa Hình Ảnh & Nội Dung */}
      {imageToEdit && (
        <div
          id="modal-edit-gallery-image"
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
        >
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full my-8 p-6 sm:p-8 shadow-2xl space-y-6 animate-in fade-in zoom-in-95 duration-150">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center">
                  <Pencil className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-white flex items-center gap-2">
                    <span>Chỉnh Sửa Hình Ảnh & Nội Dung</span>
                  </h4>
                  <p className="text-xs text-slate-400">
                    Cập nhật tiêu đề, danh mục, mô tả hoặc thay đổi hình ảnh mới
                  </p>
                </div>
              </div>

              <button
                id="btn-close-edit-modal"
                type="button"
                onClick={handleCloseEditModal}
                className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                title="Đóng cửa sổ"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Thông báo lỗi nếu có */}
            {editErrorMessage && (
              <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center gap-2 text-xs text-red-400">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{editErrorMessage}</span>
              </div>
            )}

            {/* Form Chỉnh sửa */}
            <form onSubmit={handleEditSubmit} className="space-y-5">
              
              {/* Khu vực xem trước & thay thế ảnh */}
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                    <ImageIcon className="w-4 h-4 text-amber-400" />
                    <span>Hình ảnh hiển thị</span>
                  </label>
                  {editFilePreview ? (
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                      Đã chọn ảnh mới thay thế
                    </span>
                  ) : (
                    <span className="text-[11px] text-slate-400">
                      Đang dùng ảnh hiện hành
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                  {/* Khung xem trước ảnh */}
                  <div className="sm:col-span-5 relative aspect-[16/10] rounded-xl overflow-hidden bg-slate-900 border border-slate-800 shadow-inner group">
                    <img
                      src={editFilePreview || editCustomUrl || imageToEdit.url}
                      alt={editTitle}
                      onError={(e) => {
                        const target = e.currentTarget;
                        if (!target.src.includes('xe-hong-manh-duoi-81H03761.svg')) {
                          target.src = '/images/xe-hong-manh-duoi-81H03761.svg';
                        }
                      }}
                      className="w-full h-full object-cover"
                    />
                    {editFilePreview && (
                      <div className="absolute inset-0 bg-emerald-950/40 flex items-center justify-center">
                        <span className="text-[10px] font-bold text-emerald-300 bg-slate-950/80 px-2 py-1 rounded">
                          Ảnh mới thay thế
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Vùng chọn ảnh mới hoặc nhập link URL */}
                  <div className="sm:col-span-7 space-y-2.5">
                    <input
                      ref={editFileInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files && e.target.files.length > 0) {
                          handleEditFileChange(e.target.files[0]);
                        }
                      }}
                    />

                    {/* Hộp kéo thả / click để đổi ảnh */}
                    <div
                      onClick={() => editFileInputRef.current?.click()}
                      onDragOver={handleEditDragOver}
                      onDragLeave={handleEditDragLeave}
                      onDrop={handleEditDrop}
                      className={`p-3 rounded-xl border-2 border-dashed transition-all text-center cursor-pointer ${
                        isEditDragging
                          ? 'border-amber-400 bg-amber-500/10'
                          : 'border-slate-700 hover:border-slate-600 bg-slate-900/60'
                      }`}
                    >
                      <UploadCloud className="w-5 h-5 text-amber-400 mx-auto mb-1" />
                      <p className="text-xs font-semibold text-white">
                        {editSelectedFile ? 'Bấm để chọn file khác' : 'Chọn ảnh mới từ thiết bị để thay thế'}
                      </p>
                      <p className="text-[10px] text-slate-500 mt-0.5">
                        JPG, PNG, WEBP, SVG tối đa 10MB
                      </p>
                    </div>

                    {editSelectedFile && (
                      <div className="flex items-center justify-between text-[11px] text-slate-300 px-1">
                        <span className="truncate max-w-[200px] text-emerald-400 font-mono">
                          {editSelectedFile.name}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setEditSelectedFile(null);
                            setEditFilePreview(null);
                            if (editFileInputRef.current) editFileInputRef.current.value = '';
                          }}
                          className="text-red-400 hover:text-red-300 underline cursor-pointer"
                        >
                          Giữ ảnh cũ
                        </button>
                      </div>
                    )}

                    {/* Hoặc chỉnh sửa link URL trực tiếp */}
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                        Hoặc đường dẫn ảnh trực tiếp (URL / file SVG):
                      </label>
                      <input
                        id="input-edit-custom-url"
                        type="text"
                        value={editCustomUrl}
                        onChange={(e) => {
                          setEditCustomUrl(e.target.value);
                          if (editSelectedFile) {
                            setEditSelectedFile(null);
                            setEditFilePreview(null);
                          }
                        }}
                        placeholder="/images/... hoặc https://..."
                        className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:ring-1 focus:ring-amber-500 font-mono"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Các trường nội dung */}
              <div className="space-y-4">
                {/* Tiêu đề */}
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5 uppercase tracking-wider">
                    Tiêu đề hình ảnh <span className="text-red-400">*</span>
                  </label>
                  <input
                    id="input-edit-title"
                    type="text"
                    required
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    placeholder="Nhập tiêu đề hình ảnh..."
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all placeholder-slate-500"
                  />
                </div>

                {/* Phân loại danh mục */}
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5 uppercase tracking-wider">
                    Phân loại danh mục <span className="text-red-400">*</span>
                  </label>
                  <select
                    id="select-edit-category"
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value as GalleryImage['category'])}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all"
                  >
                    <option value="fleet">Dàn Xe Limousine (Ngoại thất, xe xuất bến)</option>
                    <option value="interior">Nội Thất & Tiện Nghi (Giường massage, TV, ánh sao)</option>
                    <option value="journey">Hành Trình Chuyến Đi (Hành khách, tài xế, cung đường)</option>
                    <option value="station">Phòng Chờ, Trạm Dừng Nghỉ & Ẩm Thực</option>
                  </select>
                </div>

                {/* Chú thích hình ảnh (Caption) */}
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5 uppercase tracking-wider">
                    Chú thích chi tiết (Caption)
                  </label>
                  <textarea
                    id="textarea-edit-caption"
                    rows={3}
                    value={editCaption}
                    onChange={(e) => setEditCaption(e.target.value)}
                    placeholder="Nhập mô tả chi tiết của bức ảnh..."
                    className="w-full px-4 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all placeholder-slate-500 resize-none"
                  />
                </div>

                {/* Trạng thái ảnh nổi bật */}
                <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <input
                    id="checkbox-edit-featured"
                    type="checkbox"
                    checked={editIsFeatured}
                    onChange={(e) => setEditIsFeatured(e.target.checked)}
                    className="w-4 h-4 rounded text-amber-500 bg-slate-900 border-slate-700 focus:ring-amber-500 cursor-pointer"
                  />
                  <label htmlFor="checkbox-edit-featured" className="text-xs text-slate-300 font-semibold cursor-pointer">
                    Đánh dấu là <span className="text-amber-400">Hình ảnh nổi bật</span> (Ưu tiên hiển thị trên trang chủ)
                  </label>
                </div>
              </div>

              {/* Nút hành động Modal */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  id="btn-cancel-edit-modal"
                  type="button"
                  onClick={handleCloseEditModal}
                  className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs transition-colors cursor-pointer"
                >
                  Hủy bỏ
                </button>
                <button
                  id="btn-save-edit-modal"
                  type="submit"
                  disabled={isEditSubmitting}
                  className="px-6 py-2.5 rounded-xl font-bold text-xs text-slate-950 bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 shadow-lg shadow-amber-500/20 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isEditSubmitting ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin text-slate-950" />
                      <span>Đang lưu...</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-3.5 h-3.5 text-slate-950 stroke-[2.5]" />
                      <span>Lưu Cập Nhật</span>
                    </>
                  )}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* Modal Xác Nhận Xóa Ảnh */}
      {imageToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="w-12 h-12 rounded-full bg-red-500/10 text-red-400 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>

            <div className="text-center">
              <h4 className="text-base font-bold text-white">Xác Nhận Xóa Hình Ảnh Này?</h4>
              <p className="text-xs text-slate-400 mt-1">
                Ảnh "<strong className="text-slate-200">{imageToDelete.title}</strong>" sẽ bị gỡ bỏ khỏi thư viện và không còn hiển thị trên Landing Page.
              </p>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setImageToDelete(null)}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs transition-colors cursor-pointer"
              >
                Hủy bỏ
              </button>
              <button
                id="btn-confirm-delete-action"
                type="button"
                onClick={handleConfirmDelete}
                className="flex-1 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white font-bold text-xs transition-colors shadow-lg shadow-red-500/20 cursor-pointer"
              >
                Đồng Ý Xóa
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
