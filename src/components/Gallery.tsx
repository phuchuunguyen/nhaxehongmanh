import React, { useState, useEffect } from 'react';
import { GalleryImage, ImageCategory } from '../types';
import { galleryService } from '../services/galleryService';
import { 
  Images, 
  Sparkles, 
  Maximize2, 
  X, 
  ChevronLeft, 
  ChevronRight, 
  Calendar, 
  Tag, 
  UploadCloud, 
  RefreshCw,
  Eye
} from 'lucide-react';

interface GalleryProps {
  onNavigateToAdmin?: () => void;
}

export const Gallery: React.FC<GalleryProps> = ({ onNavigateToAdmin }) => {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<ImageCategory>('all');
  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadData() {
      try {
        setLoading(true);
        const data = await galleryService.getAllImages();
        if (isMounted) {
          setImages(data);
        }
      } catch (err) {
        console.error('Lỗi khi fetch ảnh:', err);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadData();

    const unsubscribe = galleryService.subscribe((updatedImages) => {
      setImages(updatedImages);
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  const filteredImages = activeCategory === 'all'
    ? images
    : images.filter((img) => img.category === activeCategory);

  const categories: { key: ImageCategory; label: string; count: number }[] = [
    { key: 'all', label: 'Tất cả', count: images.length },
    { key: 'fleet', label: 'Dàn xe Limousine', count: images.filter((i) => i.category === 'fleet').length },
    { key: 'interior', label: 'Nội thất VIP', count: images.filter((i) => i.category === 'interior').length },
    { key: 'journey', label: 'Hành trình', count: images.filter((i) => i.category === 'journey').length },
    { key: 'station', label: 'Trạm dừng & Ẩm thực', count: images.filter((i) => i.category === 'station').length },
  ];

  const handlePrevImage = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (selectedImageIndex === null || filteredImages.length === 0) return;
    setSelectedImageIndex((prev) => (prev! > 0 ? prev! - 1 : filteredImages.length - 1));
  };

  const handleNextImage = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (selectedImageIndex === null || filteredImages.length === 0) return;
    setSelectedImageIndex((prev) => (prev! < filteredImages.length - 1 ? prev! + 1 : 0));
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (selectedImageIndex === null) return;
      if (e.key === 'Escape') setSelectedImageIndex(null);
      if (e.key === 'ArrowLeft') handlePrevImage();
      if (e.key === 'ArrowRight') handleNextImage();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedImageIndex, filteredImages]);

  const currentModalImage = selectedImageIndex !== null ? filteredImages[selectedImageIndex] : null;

  return (
    <section id="gallery" className="py-20 lg:py-24 bg-[#0a0e17] text-white border-b border-white/[0.08] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-bold uppercase tracking-wider mb-3">
              <Images className="w-3.5 h-3.5" />
              <span>Thư viện ảnh thực tế</span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight">
              Hình Ảnh Trực Quan Dàn Xe & Chuyến Đi
            </h2>
            <p className="text-slate-400 text-sm mt-1 max-w-xl">
              100% hình ảnh thực tế từ dàn xe Limousine JAC Sunray 81H-037.61 và trạm dừng chân Tây Nguyên.
            </p>
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5 self-start md:self-auto bg-[#111726] p-1 rounded-2xl border border-white/[0.08]">
            {categories.map((cat) => (
              <button
                key={cat.key}
                id={`filter-cat-${cat.key}`}
                onClick={() => {
                  setActiveCategory(cat.key);
                  setSelectedImageIndex(null);
                }}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  activeCategory === cat.key
                    ? 'bg-amber-400 text-slate-950 shadow-md'
                    : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
                }`}
              >
                <span>{cat.label}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${activeCategory === cat.key ? 'bg-black/20 text-slate-950' : 'bg-white/[0.08] text-slate-400'}`}>
                  {cat.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24">
            <RefreshCw className="w-8 h-8 text-amber-400 animate-spin mb-3" />
            <span className="text-sm text-slate-400">Đang tải dữ liệu thư viện ảnh...</span>
          </div>
        ) : filteredImages.length === 0 ? (
          <div className="text-center py-16 bg-[#111726]/40 rounded-3xl border border-white/[0.08]">
            <Images className="w-12 h-12 text-slate-600 mx-auto mb-3" />
            <p className="text-slate-400 text-sm">Chưa có hình ảnh nào trong danh mục này.</p>
          </div>
        ) : (
          /* Grid Hình Ảnh Đẳng Cấp */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredImages.map((image, index) => (
              <div
                key={image.id}
                id={`gallery-item-${image.id}`}
                onClick={() => setSelectedImageIndex(index)}
                className="group relative rounded-3xl overflow-hidden bg-[#111726] border border-white/[0.08] shadow-xl hover:border-amber-400/50 hover:shadow-2xl hover:shadow-amber-500/10 transition-all duration-300 cursor-pointer flex flex-col"
              >
                {/* Ảnh chính */}
                <div className="relative aspect-[16/10] overflow-hidden bg-black/40">
                  <img
                    src={image.url}
                    alt={image.title}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      const target = e.currentTarget;
                      if (!target.src.includes('xe-hong-manh-duoi-81H03761.svg')) {
                        target.src = '/images/xe-hong-manh-duoi-81H03761.svg';
                      }
                    }}
                    className="w-full h-full object-cover object-center group-hover:scale-106 transition-transform duration-500"
                  />
                  
                  {/* Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0d121f] via-transparent to-black/30 opacity-70 group-hover:opacity-50 transition-opacity" />

                  {/* Badge danh mục */}
                  <div className="absolute top-3.5 left-3.5">
                    <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-black/70 backdrop-blur-md text-amber-300 border border-white/[0.1] flex items-center gap-1.5 shadow-sm">
                      <Tag className="w-3 h-3 text-amber-400" />
                      {image.category === 'fleet' && 'Dàn Xe'}
                      {image.category === 'interior' && 'Nội Thất'}
                      {image.category === 'journey' && 'Hành Trình'}
                      {image.category === 'station' && 'Trạm Dừng & Ẩm Thực'}
                    </span>
                  </div>

                  {/* Nút phóng to */}
                  <div className="absolute top-3.5 right-3.5 opacity-0 group-hover:opacity-100 transition-all transform scale-75 group-hover:scale-100">
                    <div className="w-8 h-8 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center shadow-lg">
                      <Maximize2 className="w-4 h-4" />
                    </div>
                  </div>
                </div>

                {/* Thông tin ảnh */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-sm sm:text-base font-black text-white group-hover:text-amber-400 transition-colors line-clamp-1">
                      {image.title}
                    </h3>
                    {image.caption && (
                      <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                        {image.caption}
                      </p>
                    )}
                  </div>

                  <div className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-between text-[11px] text-slate-400">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-3 h-3 text-slate-500" />
                      {new Date(image.createdAt).toLocaleDateString('vi-VN')}
                    </span>
                    <span className="text-amber-400 font-semibold group-hover:text-amber-300 flex items-center gap-1">
                      <Eye className="w-3 h-3" /> Xem chi tiết
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Nút Quản Trị Viên */}
        {onNavigateToAdmin && (
          <div className="mt-12 p-6 rounded-3xl bg-[#111726]/60 border border-white/[0.08] flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 text-left">
              <div className="w-10 h-10 rounded-xl bg-amber-400/10 text-amber-400 border border-amber-500/20 flex items-center justify-center shrink-0">
                <UploadCloud className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">Quản trị viên cần đăng tải thêm hình ảnh hoặc chỉnh sửa?</h4>
                <p className="text-xs text-slate-400">Đăng nhập vào hệ thống để cập nhật ảnh xe, trần LED, trạm dừng chân mới.</p>
              </div>
            </div>
            <button
              id="gallery-btn-open-admin"
              onClick={onNavigateToAdmin}
              className="px-5 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-amber-400 font-bold text-xs border border-white/[0.1] transition-all flex items-center gap-2 shrink-0 cursor-pointer"
            >
              <span>Mở Bảng Điều Khiển Admin</span>
            </button>
          </div>
        )}

      </div>

      {/* Lightbox Modal Xem Chi Tiết */}
      {currentModalImage && (
        <div
          id="gallery-lightbox-modal"
          onClick={() => setSelectedImageIndex(null)}
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-2xl flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200"
        >
          {/* Nút Đóng */}
          <button
            id="lightbox-btn-close"
            onClick={() => setSelectedImageIndex(null)}
            className="absolute top-5 right-5 z-20 p-3 rounded-full bg-white/[0.1] hover:bg-white/[0.2] text-white transition-colors cursor-pointer"
            title="Đóng (ESC)"
          >
            <X className="w-6 h-6" />
          </button>

          {/* Nút Lùi */}
          <button
            id="lightbox-btn-prev"
            onClick={handlePrevImage}
            className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-20 p-3.5 rounded-full bg-white/[0.1] hover:bg-amber-400 hover:text-slate-950 text-white transition-all cursor-pointer"
            title="Ảnh trước (Mũi tên trái)"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          {/* Nút Tiến */}
          <button
            id="lightbox-btn-next"
            onClick={handleNextImage}
            className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-20 p-3.5 rounded-full bg-white/[0.1] hover:bg-amber-400 hover:text-slate-950 text-white transition-all cursor-pointer"
            title="Ảnh kế tiếp (Mũi tên phải)"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          {/* Khung Chi Tiết Modal */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-5xl w-full max-h-[90vh] flex flex-col rounded-3xl overflow-hidden bg-[#101626] border border-white/[0.1] shadow-2xl"
          >
            <div className="relative flex-1 bg-black flex items-center justify-center overflow-hidden min-h-[300px] max-h-[70vh]">
              <img
                src={currentModalImage.url}
                alt={currentModalImage.title}
                referrerPolicy="no-referrer"
                onError={(e) => {
                  const target = e.currentTarget;
                  if (!target.src.includes('xe-hong-manh-duoi-81H03761.svg')) {
                    target.src = '/images/xe-hong-manh-duoi-81H03761.svg';
                  }
                }}
                className="max-w-full max-h-[70vh] object-contain mx-auto"
              />
            </div>

            <div className="p-6 bg-[#101626] border-t border-white/[0.08]">
              <div className="flex items-center justify-between gap-3 mb-2">
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-400/10 text-amber-400 border border-amber-500/20">
                  {currentModalImage.category === 'fleet' && 'Dàn Xe Limousine'}
                  {currentModalImage.category === 'interior' && 'Nội Thất VIP'}
                  {currentModalImage.category === 'journey' && 'Hành Trình Chuyến Đi'}
                  {currentModalImage.category === 'station' && 'Trạm Dừng & Ẩm Thực'}
                </span>
                <span className="text-xs text-slate-400">
                  {selectedImageIndex! + 1} / {filteredImages.length}
                </span>
              </div>

              <h3 className="text-lg sm:text-xl font-black text-white mb-1.5">
                {currentModalImage.title}
              </h3>

              {currentModalImage.caption && (
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {currentModalImage.caption}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
