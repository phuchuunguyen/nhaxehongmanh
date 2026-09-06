/**
 * Gallery Service - Quản lý dữ liệu Thư viện ảnh Nhà Xe Hồng Mạnh
 * Hỗ trợ lưu trữ bền vững (Local Persistence) kết hợp đồng bộ Supabase Cloud
 */

import { GalleryImage } from '../types';
import { isSupabaseConfigured, fetchImagesFromSupabase, uploadImageToSupabase, deleteImageFromSupabase } from '../lib/supabase';

// Dữ liệu hình ảnh mẫu chất lượng cao khởi tạo ban đầu
export const INITIAL_GALLERY_IMAGES: GalleryImage[] = [
  {
    id: 'hm-img-1',
    title: 'Dàn Xe Limousine Cung Điện Di Động Hồng Mạnh 2025',
    caption: 'Đội xe phòng VIP 22 cabin riêng biệt, phục vụ tuyến Hà Nội - Nam Định - Nghệ An - Đà Nẵng.',
    category: 'fleet',
    url: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?q=80&w=1400&auto=format&fit=crop',
    createdAt: '2025-01-15T08:30:00.000Z',
    isFeatured: true,
  },
  {
    id: 'hm-img-2',
    title: 'Khoang Giường Nằm Massage Hạng Thương Gia',
    caption: 'Mỗi phòng đều có rèm che riêng tư, đệm da êm ái tích hợp massage 8 chế độ thư giãn.',
    category: 'interior',
    url: 'https://images.unsplash.com/photo-1570125909232-eb263c188f7e?q=80&w=1400&auto=format&fit=crop',
    createdAt: '2025-01-16T09:15:00.000Z',
    isFeatured: true,
  },
  {
    id: 'hm-img-3',
    title: 'Nội Thất Trần Ánh Sao & Màn Hình Giải Trí Cá Nhân',
    caption: 'Hệ thống Smart TV kết nối Youtube, tai nghe chống ồn và cổng sạc nhanh đa năng.',
    category: 'interior',
    url: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?q=80&w=1400&auto=format&fit=crop',
    createdAt: '2025-01-18T14:20:00.000Z',
    isFeatured: true,
  },
  {
    id: 'hm-img-4',
    title: 'Đoàn Xe Xuất Bến Đúng Giờ Tại Bến Xe Trung Tâm',
    caption: 'Cam kết 100% không bắt khách dọc đường, chạy đúng tuyến, đúng giờ đã thông báo.',
    category: 'fleet',
    url: 'https://images.unsplash.com/photo-1570125909517-53cb21c89ff2?q=80&w=1400&auto=format&fit=crop',
    createdAt: '2025-01-20T10:00:00.000Z',
  },
  {
    id: 'hm-img-5',
    title: 'Hành Trình Êm Ái Trên Cung Đường Cao Tốc Bắc Nam',
    caption: 'Hệ thống bóng hơi giảm xóc cao cấp giúp quý khách có giấc ngủ sâu suốt chuyến đi.',
    category: 'journey',
    url: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?q=80&w=1400&auto=format&fit=crop',
    createdAt: '2025-01-22T16:45:00.000Z',
  },
  {
    id: 'hm-img-6',
    title: 'Hành Khách Thư Giãn Trải Nghiệm Dịch Vụ 5 Sao',
    caption: 'Phục vụ miễn phí nước suối đóng chai tinh khiết, khăn lạnh thơm và đồ ăn nhẹ.',
    category: 'journey',
    url: 'https://images.unsplash.com/photo-1517649763962-0c623266ddc0?q=80&w=1400&auto=format&fit=crop',
    createdAt: '2025-01-24T11:10:00.000Z',
  },
  {
    id: 'hm-img-7',
    title: 'Phòng Chờ VIP & Trạm Dừng Nghỉ Đạt Chuẩn',
    caption: 'Không gian phòng chờ máy lạnh sạch sẽ, lịch sự với quầy trà bánh phục vụ khách quý.',
    category: 'station',
    url: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?q=80&w=1400&auto=format&fit=crop',
    createdAt: '2025-01-25T13:00:00.000Z',
  },
  {
    id: 'hm-img-8',
    title: 'Khoang Xe Đơn 34 Phòng Cao Cấp Đời Mới 2025',
    caption: 'Thiết kế sang trọng, tông màu ấm cúng, cách âm vượt trội chống say xe hiệu quả.',
    category: 'interior',
    url: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?q=80&w=1400&auto=format&fit=crop',
    createdAt: '2025-01-26T15:30:00.000Z',
  },
  {
    id: 'hm-img-9',
    title: 'Đội Ngũ Bác Tài Chuyên Nghiệp - Tận Tâm',
    caption: '100% tài xế được đào tạo bài bản về đạo đức nghề nghiệp và tay lái vững vàng.',
    category: 'journey',
    url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=1400&auto=format&fit=crop',
    createdAt: '2025-01-28T09:00:00.000Z',
  }
];

const LOCAL_STORAGE_KEY = 'hongmanh_gallery_images_v2';

// Quản lý listener để cập nhật giao diện thời gian thực (realtime)
type ChangeListener = (images: GalleryImage[]) => void;
const listeners: Set<ChangeListener> = new Set();

function notifyListeners(images: GalleryImage[]) {
  listeners.forEach((listener) => {
    try {
      listener(images);
    } catch (err) {
      console.error('Lỗi khi kích hoạt listener cập nhật ảnh:', err);
    }
  });
}

export const galleryService = {
  /**
   * Đăng ký lắng nghe khi có thay đổi danh sách ảnh
   */
  subscribe(listener: ChangeListener): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },

  /**
   * Lấy danh sách toàn bộ ảnh (từ Supabase nếu có, hoặc Local Storage có fallback ban đầu)
   */
  async getAllImages(): Promise<GalleryImage[]> {
    // 1. Nếu có Supabase đã kết nối, thử fetch từ cloud trước
    if (isSupabaseConfigured) {
      try {
        const cloudImages = await fetchImagesFromSupabase();
        if (cloudImages.length > 0) {
          localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(cloudImages));
          return cloudImages;
        }
      } catch (e) {
        console.warn('Không thể kết nối Supabase, chuyển sang bộ nhớ cục bộ:', e);
      }
    }

    // 2. Đọc từ Local Storage
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (stored) {
        const parsed: GalleryImage[] = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.error('Lỗi đọc localStorage:', e);
    }

    // 3. Sử dụng danh sách mẫu ban đầu nếu chưa có dữ liệu
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(INITIAL_GALLERY_IMAGES));
    return INITIAL_GALLERY_IMAGES;
  },

  /**
   * Thêm ảnh mới vào hệ thống (hỗ trợ cả Supabase & Local File dạng DataURL)
   */
  async addImage(
    file: File | null,
    data: { title: string; caption?: string; category: GalleryImage['category']; customUrl?: string }
  ): Promise<GalleryImage> {
    let imageUrl = data.customUrl || '';

    // Nếu người dùng chọn file thực tế
    if (file) {
      // Nếu có cấu hình Supabase Storage
      if (isSupabaseConfigured) {
        try {
          const uploaded = await uploadImageToSupabase(file, {
            title: data.title,
            caption: data.caption,
            category: data.category,
          });
          if (uploaded) {
            const currentList = await this.getAllImages();
            const updated = [uploaded, ...currentList];
            localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
            notifyListeners(updated);
            return uploaded;
          }
        } catch (supabaseError) {
          console.warn('Lỗi upload Supabase, chuyển sang lưu trữ cục bộ:', supabaseError);
        }
      }

      // Fallback: Chuyển đổi file sang Base64 DataURL để lưu trữ trên trình duyệt
      imageUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = (error) => reject(error);
        reader.readAsDataURL(file);
      });
    }

    // Tạo bản ghi ảnh mới
    const newImage: GalleryImage = {
      id: `hm-img-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
      title: data.title.trim(),
      caption: (data.caption || '').trim(),
      category: data.category,
      url: imageUrl || 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?q=80&w=1200&auto=format&fit=crop',
      createdAt: new Date().toISOString(),
      isFeatured: false,
    };

    const currentList = await this.getAllImages();
    const updatedList = [newImage, ...currentList];

    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updatedList));
    } catch (quotaError) {
      console.warn('LocalStorage quota limit, keeping top 25 images:', quotaError);
      const trimmed = updatedList.slice(0, 25);
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(trimmed));
    }

    notifyListeners(updatedList);
    return newImage;
  },

  /**
   * Xóa một ảnh khỏi danh sách
   */
  async deleteImage(id: string): Promise<boolean> {
    if (isSupabaseConfigured) {
      try {
        await deleteImageFromSupabase(id);
      } catch (err) {
        console.warn('Lỗi khi xóa từ Supabase:', err);
      }
    }

    const currentList = await this.getAllImages();
    const updatedList = currentList.filter((img) => img.id !== id);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updatedList));
    notifyListeners(updatedList);
    return true;
  },

  /**
   * Khôi phục lại dữ liệu mẫu gốc
   */
  async resetToDefaults(): Promise<GalleryImage[]> {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(INITIAL_GALLERY_IMAGES));
    notifyListeners(INITIAL_GALLERY_IMAGES);
    return INITIAL_GALLERY_IMAGES;
  }
};
