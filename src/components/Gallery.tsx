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

  // Tải dữ liệu ảnh tự động khi component mount & đăng ký realtime update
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
        console.error('Lỗi khi fetch ảnh từ database:', err);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadData();

    // Lắng nghe sự kiện khi Admin thêm/xóa ảnh để cập nhật ngay lập tức
    const unsubscribe = galleryService.subscribe((updatedImages) => {
      setImages(updatedImages);
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  // Lọc ảnh theo danh mục đã chọn
  const filteredImages = activeCategory === 'all'
    ? images
    : images.filter((img) => img.category === activeCategory);

  const categories: { key: ImageCategory; label: string; count: number }[] = [
    { key: 'all', label: 'Tất Cả', count: images.length },
    { key: 'fleet', label: 'Dàn Xe Limousine', count: images.filter((i) => i.category === 'fleet').length },
    { key: 'interior', label: 'Nội Thất & Tiện Nghi', count: images.filter((i) => i.category === 'interior').length },
    { key: 'journey', label: 'Hành Trình Chuyến Đi', count: images.filter((i) => i.category === 'journey').length },
    { key: 'station', label: 'Phòng Chờ & Trạm Dừng', count: images.filter((i) => i.category === 'station').length },
  ];

  // Chuyển ảnh trong Lightbox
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

  // Đóng modal khi nhấn phím ESC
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
    <section id="gallery" className="py-24 bg-slate-900 border-t border-slate-800 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header của mục Gallery */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold uppercase tracking-wider mb-3">
            <Images className="w-3.5 h-3.5" />
            <span>Thư Viện Ảnh Trực Tuyến</span>
          </div>

          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-white">
            Hình Ảnh Thực Tế Dàn Xe & Chuyến Đi
          </h2>
          <p className="text-slate-300 text-sm sm:text-base mt-2">
            100% hình ảnh thực tế từ các chuyến xe của Nhà xe Hồng Mạnh. Trải nghiệm không gian sang trọng, sạch sẽ và tiện nghi trước khi đặt vé.
          </p>
        </div>

        {/* Thanh lọc Danh mục */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
          {categories.map((cat) => (
            <button
              key={cat.key}
              id={`filter-cat-${cat.key}`}
              onClick={() => {
                setActiveCategory(cat.key);
                setSelectedImageIndex(null);
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeCategory === cat.key
                  ? 'bg-amber-400 text-slate-950 shadow-lg shadow-amber-500/25 scale-105'
                  : 'bg-slate-950/80 text-slate-300 border border-slate-800 hover:border-slate-700 hover:text-white'
              }`}
            >
              <span>{cat.label}</span>
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                  activeCategory === cat.key ? 'bg-slate-950/20 text-slate-950 font-black' : 'bg-slate-800 text-slate-400'
                }`}
              >
                {cat.count}
              </span>
            </button>
          ))}
        </div>

        {/* Trạng thái tải dữ liệu */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <RefreshCw className="w-8 h-8 text-amber-400 animate-spin mb-3" />
            <span className="text-sm text-slate-400">Đang tải dữ liệu thư viện ảnh từ Database...</span>
          </div>
        ) : filteredImages.length === 0 ? (
          <div className="text-center py-16 bg-slate-950/50 rounded-2xl border border-slate-800">
            <Images className="w-12 h-12 text-slate-600 mx-auto mb-3" />
            <p className="text-slate-400 text-sm">Chưa có hình ảnh nào trong danh mục này.</p>
            {onNavigateToAdmin && (
              <button
                onClick={onNavigateToAdmin}
                className="mt-4 px-4 py-2 rounded-lg bg-amber-400 text-slate-950 text-xs font-bold hover:bg-amber-300"
              >
                Tải ảnh mới lên từ Dashboard
              </button>
            )}
          </div>
        ) : (
          /* Grid hiển thị danh sách hình ảnh */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredImages.map((image, index) => (
              <div
                key={image.id}
                id={`gallery-item-${image.id}`}
                onClick={() => setSelectedImageIndex(index)}
                className="group relative rounded-2xl overflow-hidden bg-slate-950 border border-slate-800/90 shadow-lg hover:border-amber-500/60 hover:shadow-2xl hover:shadow-amber-500/10 transition-all duration-300 cursor-pointer flex flex-col"
              >
                {/* Ảnh chính có zoom hover */}
                <div className="relative aspect-[16/10] overflow-hidden bg-slate-900">
                  <img
                    src={image.url}
                    alt={image.title}
                    loading="lazy"
                    className="w-full h-full object-cover object-center group-hover:scale-110 transition-transform duration-500 filter brightness-95 group-hover:brightness-105"
                  />
                  
                  {/* Overlay khi hover */}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent opacity-80 group-hover:opacity-90 transition-opacity" />

                  {/* Badge danh mục góc trên */}
                  <div className="absolute top-3 left-3">
                    <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-slate-950/80 backdrop-blur-md text-amber-300 border border-slate-700/80 flex items-center gap-1">
                      <Tag className="w-3 h-3 text-amber-400" />
                      {image.category === 'fleet' && 'Dàn Xe'}
                      {image.category === 'interior' && 'Nội Thất'}
                      {image.category === 'journey' && 'Hành Trình'}
                      {image.category === 'station' && 'Phòng Chờ'}
                    </span>
                  </div>

                  {/* Icon phóng to góc trên phải */}
                  <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity transform group-hover:scale-100 scale-75">
                    <div className="w-8 h-8 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center shadow-lg">
                      <Maximize2 className="w-4 h-4" />
                    </div>
                  </div>
                </div>

                {/* Phần thông tin & Chú thích dưới ảnh */}
                <div className="p-4 flex-1 flex flex-col justify-between bg-slate-950/90">
                  <div>
                    <h3 className="text-sm font-bold text-white group-hover:text-amber-400 transition-colors line-clamp-1">
                      {image.title}
                    </h3>
                    {image.caption && (
                      <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                        {image.caption}
                      </p>
                    )}
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-slate-400" />
                      {new Date(image.createdAt).toLocaleDateString('vi-VN')}
                    </span>
                    <span className="text-amber-400/80 font-medium group-hover:text-amber-400 flex items-center gap-1">
                      <Eye className="w-3 h-3" /> Xem ảnh lớn
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Nút Call To Action hướng đến Admin Upload */}
        <div className="mt-14 p-6 rounded-2xl bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
              <UploadCloud className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">Quản trị viên cần cập nhật thêm hình ảnh mới?</h4>
              <p className="text-xs text-slate-400">Đăng nhập vào bảng điều khiển để tải ảnh mới lên Storage hoặc gỡ bỏ ảnh cũ.</p>
            </div>
          </div>
          {onNavigateToAdmin && (
            <button
              id="gallery-btn-open-admin"
              onClick={onNavigateToAdmin}
              className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 font-bold text-xs border border-slate-700 transition-all flex items-center gap-2 shrink-0 cursor-pointer"
            >
              <span>Vào Quản Trị Thư Viện</span>
            </button>
          )}
        </div>

      </div>

      {/* Lightbox Modal Xem Ảnh Chi Tiết */}
      {currentModalImage && (
        <div
          id="gallery-lightbox-modal"
          onClick={() => setSelectedImageIndex(null)}
          className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-xl flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200"
        >
          {/* Nút Đóng Modal */}
          <button
            id="lightbox-btn-close"
            onClick={() => setSelectedImageIndex(null)}
            className="absolute top-5 right-5 z-20 p-2.5 rounded-full bg-slate-800/80 hover:bg-slate-700 text-white transition-colors cursor-pointer"
            title="Đóng (ESC)"
          >
            <X className="w-6 h-6" />
          </button>

          {/* Nút Chuyển Ảnh Trước */}
          <button
            id="lightbox-btn-prev"
            onClick={handlePrevImage}
            className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-20 p-3 rounded-full bg-slate-800/80 hover:bg-amber-400 hover:text-slate-950 text-white transition-all cursor-pointer"
            title="Ảnh trước (Mũi tên trái)"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          {/* Nút Chuyển Ảnh Kế Tiếp */}
          <button
            id="lightbox-btn-next"
            onClick={handleNextImage}
            className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-20 p-3 rounded-full bg-slate-800/80 hover:bg-amber-400 hover:text-slate-950 text-white transition-all cursor-pointer"
            title="Ảnh kế tiếp (Mũi tên phải)"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          {/* Khung Nội dung Modal */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-5xl w-full max-h-[90vh] flex flex-col rounded-2xl overflow-hidden bg-slate-900 border border-slate-800 shadow-2xl"
          >
            <div className="relative flex-1 bg-black flex items-center justify-center overflow-hidden min-h-[300px] max-h-[70vh]">
              <img
                src={currentModalImage.url}
                alt={currentModalImage.title}
                className="max-w-full max-h-[70vh] object-contain mx-auto"
              />
            </div>

            {/* Thông tin chi tiết ảnh */}
            <div className="p-5 sm:p-6 bg-slate-900 border-t border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30">
                  {currentModalImage.category === 'fleet' && 'Dàn Xe Limousine'}
                  {currentModalImage.category === 'interior' && 'Nội Thất Tiện Nghi'}
                  {currentModalImage.category === 'journey' && 'Hành Trình Chuyến Đi'}
                  {currentModalImage.category === 'station' && 'Phòng Chờ & Trạm Nghỉ'}
                </span>
                <span className="text-xs text-slate-400">
                  Ảnh {selectedImageIndex! + 1} / {filteredImages.length}
                </span>
              </div>

              <h3 className="text-lg sm:text-xl font-bold text-white mb-1.5">
                {currentModalImage.title}
              </h3>

              {currentModalImage.caption && (
                <p className="text-sm text-slate-300 leading-relaxed">
                  {currentModalImage.caption}
                </p>
              )}

              <div className="mt-3 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                <span>Nhà xe Hồng Mạnh • Ảnh chụp thực tế</span>
                <span>Ngày đăng: {new Date(currentModalImage.createdAt).toLocaleDateString('vi-VN')}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
