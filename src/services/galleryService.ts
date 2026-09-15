/**
 * Gallery Service - Quản lý dữ liệu Thư viện ảnh Nhà Xe Hồng Mạnh
 * Hỗ trợ lưu trữ bền vững (Local Persistence) kết hợp đồng bộ Supabase Cloud
 */

import { GalleryImage } from '../types';
import {
  isSupabaseConfigured,
  fetchImagesFromSupabase,
  uploadImageToSupabase,
  deleteImageFromSupabase,
  updateImageInSupabase,
  addGalleryImageRecord,
} from '../lib/supabase';

// Dữ liệu hình ảnh chính thức của Nhà Xe Hồng Mạnh (Gia Lai ⇄ Bình Định)
export const INITIAL_GALLERY_IMAGES: GalleryImage[] = [
  {
    id: 'hm-img-1',
    title: 'Đuôi Xe Limousine JAC Sunray Hồng Mạnh (81H-037.61)',
    caption: 'Đuôi xe màu trắng ngọc trai dán chữ vàng HỒNG - MẠNH, số hotline 0981.52.4444, tem Xe Hợp Đồng, phù hiệu Sunray ABS+EBD và biển kiểm soát vàng Gia Lai 81H-037.61.',
    category: 'fleet',
    url: '/images/xe-hong-manh-duoi-81H03761.svg',
    createdAt: '2025-02-01T08:30:00.000Z',
    isFeatured: true,
  },
  {
    id: 'hm-img-2',
    title: 'Đầu Xe Limousine VIP Hồng Mạnh JAC Sunray (81H-037.61)',
    caption: 'Mặt trước xe với lưới tản nhiệt mạ chrome sáng bóng, đèn bi-xenon DRL, dải chắn nắng HỒNG - MẠNH 0981.52.4444 và decal hello thực tế trên kính lái.',
    category: 'fleet',
    url: '/images/xe-hong-manh-dau-81H03761.svg',
    createdAt: '2025-02-02T09:15:00.000Z',
    isFeatured: true,
  },
  {
    id: 'hm-img-3',
    title: 'Trần Xe Limousine LED Ánh Sao La Bàn 3D Đổi Màu',
    caption: 'Nội thất xe sang trọng với trần LED ánh sao la bàn 3D phát sáng đa sắc vàng - xanh cyan, điều hòa gió riêng và đồng hồ LED kỹ thuật số.',
    category: 'interior',
    url: '/images/tran-xe-led-la-ban-3d.svg',
    createdAt: '2025-02-03T14:20:00.000Z',
    isFeatured: true,
  },
  {
    id: 'hm-img-4',
    title: 'Biển Hiệu Tuyến Cố Định Chính Thức Nhà Xe Hồng Mạnh',
    caption: 'Biển tuyến: Gia Lai ⇄ Bình Định. Lộ trình đón trả: Ia Grai ⇄ Sân bay Phù Cát ⇄ Bồng Sơn ⇄ Hoài Ân. Đi 05h00 Gia Lai, Về 10h00 Hoài Ân. Hotline: 098.152.4444 - 0906.945.950.',
    category: 'journey',
    url: '/images/bien-tuyen-chinh-thuc.svg',
    createdAt: '2025-02-04T10:00:00.000Z',
    isFeatured: true,
  },
  {
    id: 'hm-img-5',
    title: 'Khoang Ghế Da Limousine VIP Ngả Lưng Sâu',
    caption: 'Ghế ngồi bọc da cao cấp may quả trám, đệm êm ái, bệ tỳ tay có cổng sạc điện thoại USB và rèm che nắng cách nhiệt tiện lợi.',
    category: 'interior',
    url: '/images/khoang-ghe-vip-sunray.svg',
    createdAt: '2025-02-05T09:00:00.000Z',
    isFeatured: false,
  },
  {
    id: 'hm-img-6',
    title: 'Đặc Sản Cơm Lam Gà Nướng Than Hoa Tại Trạm Dừng Chân',
    caption: 'Mâm đặc sản Tây Nguyên phục vụ hành khách: Gà đồi nướng than hoa vàng ruộm, cơm lam nếp nương ống tre thơm lừng, thịt xiên nướng lụi và muối ớt é rừng Gia Lai cay nồng.',
    category: 'station',
    url: '/images/am-thuc-ga-nuong-com-lam.svg',
    createdAt: '2025-02-06T10:00:00.000Z',
    isFeatured: true,
  },
  {
    id: 'hm-img-7',
    title: 'Không Gian Văn Hóa Nhà Sàn & Cồng Chiêng Tây Nguyên',
    caption: 'Trạm dừng chân mang đậm bản sắc vùng đất đỏ Bazan Gia Lai với nhà sàn mái tranh cao vút, dàn cồng chiêng đồng và tượng gỗ dân gian Tây Nguyên.',
    category: 'station',
    url: '/images/tram-dung-chan-nha-san.svg',
    createdAt: '2025-02-07T16:45:00.000Z',
    isFeatured: false,
  },
  {
    id: 'hm-img-8',
    title: 'Bản Đồ Hành Trình Tuyến Quốc Lộ 19 (Ia Grai ⇄ Hoài Ân)',
    caption: 'Hành trình thuận tiện từ Ia Grai qua Pleiku, Đak Pơ, An Khê đưa đón thẳng về sân bay Phù Cát, Bồng Sơn, Hoài Ân an toàn, đúng giờ.',
    category: 'journey',
    url: '/images/ban-do-quoc-lo-19.svg',
    createdAt: '2025-02-08T11:10:00.000Z',
    isFeatured: false,
  }
];

const LOCAL_STORAGE_KEY = 'hongmanh_gallery_images_v5_exact';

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

/**
 * Nén ảnh tự động trước khi lưu Base64 vào LocalStorage
 * Giảm độ phân giải xuống tối đa 1280px và nén JPEG/WebP để tránh lỗi "hạn ngạch đã vượt" (QuotaExceededError)
 */
async function compressImageToDataUrl(file: File, maxWidth = 1280, maxHeight = 960, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(e.target?.result as string);
          return;
        }

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, width, height);

        const mimeType = file.type === 'image/png' ? 'image/webp' : 'image/jpeg';
        try {
          const dataUrl = canvas.toDataURL(mimeType, quality);
          resolve(dataUrl);
        } catch {
          resolve(canvas.toDataURL('image/jpeg', quality));
        }
      };
      img.onerror = () => resolve(e.target?.result as string);
      img.src = e.target?.result as string;
    };
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
  });
}

function safeSaveToLocalStorage(list: GalleryImage[]) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(list));
    return;
  } catch (err) {
    console.warn('Lỗi vượt hạn ngạch LocalStorage, đang tự động tối ưu hóa dung lượng:', err);
  }

  // Nếu dung lượng vượt quá hạn ngạch trình duyệt:
  try {
    const trimmed = list.slice(0, 15);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(trimmed));
    return;
  } catch (err2) {
    console.warn('Vẫn vượt hạn ngạch sau khi cắt bớt, đang dọn dẹp cache:', err2);
  }

  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key !== LOCAL_STORAGE_KEY && key !== 'hongmanh_company_config') {
        localStorage.removeItem(key);
      }
    }
    const minimal = list.slice(0, 10);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(minimal));
  } catch (finalErr) {
    console.error('Không thể ghi vào LocalStorage:', finalErr);
  }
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
    // Tự động dọn dẹp các cache key cũ để xóa sạch ảnh không đúng
    try {
      localStorage.removeItem('hongmanh_gallery_images_v1');
      localStorage.removeItem('hongmanh_gallery_images_v2');
      localStorage.removeItem('hongmanh_gallery_images_v3');
      localStorage.removeItem('hongmanh_gallery_images_v4');
    } catch {
      // Bỏ qua nếu có lỗi
    }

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
          // Lọc bỏ toàn bộ ảnh cũ từ unsplash
          const cleanImages = parsed.filter(
            (img) => !img.url.includes('unsplash.com') && !img.url.includes('images.unsplash')
          );
          if (cleanImages.length > 0) {
            return cleanImages;
          }
        }
      }
    } catch (e) {
      console.error('Lỗi đọc localStorage:', e);
    }

    // 3. Sử dụng danh sách ảnh chuẩn chính thức ban đầu nếu chưa có dữ liệu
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
            const updated = [uploaded, ...currentList.filter((img) => img.id !== uploaded.id)];
            localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
            notifyListeners(updated);
            return uploaded;
          }
        } catch (supabaseError) {
          console.error('Lỗi upload Supabase, chuyển sang lưu trữ cục bộ:', supabaseError);
        }
      }

      // Fallback: Tự động nén ảnh và chuyển đổi sang Base64 DataURL tối ưu dung lượng nhỏ để lưu trữ trên trình duyệt
      imageUrl = await compressImageToDataUrl(file);
    } else if (data.customUrl && data.customUrl.trim()) {
      if (isSupabaseConfigured) {
        try {
          const cloudRecord = await addGalleryImageRecord({
            title: data.title.trim(),
            caption: (data.caption || '').trim(),
            category: data.category,
            url: data.customUrl.trim(),
          });
          if (cloudRecord) {
            const currentList = await this.getAllImages();
            const updated = [cloudRecord, ...currentList.filter((img) => img.id !== cloudRecord.id)];
            localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
            notifyListeners(updated);
            return cloudRecord;
          }
        } catch (e) {
          console.error('Lỗi lưu URL ảnh lên Supabase:', e);
        }
      }
    }

    // Tạo bản ghi ảnh mới
    const newImage: GalleryImage = {
      id: `hm-img-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
      title: data.title.trim(),
      caption: (data.caption || '').trim(),
      category: data.category,
      url: imageUrl || '/images/xe-hong-manh-duoi-81H03761.svg',
      createdAt: new Date().toISOString(),
      isFeatured: false,
    };

    const currentList = await this.getAllImages();
    const updatedList = [newImage, ...currentList];

    safeSaveToLocalStorage(updatedList);
    notifyListeners(updatedList);
    return newImage;
  },

  /**
   * Cập nhật thông tin hình ảnh (tiêu đề, chú thích, phân loại, trạng thái nổi bật hoặc thay thế ảnh)
   */
  async updateImage(
    id: string,
    data: {
      title: string;
      caption?: string;
      category: GalleryImage['category'];
      isFeatured?: boolean;
      newFile?: File | null;
      customUrl?: string;
    }
  ): Promise<GalleryImage> {
    const currentList = await this.getAllImages();
    const existingIndex = currentList.findIndex((img) => img.id === id);
    if (existingIndex === -1) {
      throw new Error('Không tìm thấy hình ảnh cần sửa trong hệ thống.');
    }

    const existing = currentList[existingIndex];
    let newImageUrl = existing.url;

    // Nếu người dùng chọn tải ảnh mới thay thế
    if (data.newFile) {
      if (isSupabaseConfigured) {
        try {
          const uploaded = await uploadImageToSupabase(data.newFile, {
            title: data.title,
            caption: data.caption,
            category: data.category,
          });
          if (uploaded) {
            newImageUrl = uploaded.url;
          }
        } catch (supabaseError) {
          console.warn('Lỗi upload ảnh mới lên Supabase, dùng DataURL:', supabaseError);
        }
      }

      if (newImageUrl === existing.url) {
        newImageUrl = await compressImageToDataUrl(data.newFile);
      }
    } else if (data.customUrl && data.customUrl.trim()) {
      newImageUrl = data.customUrl.trim();
    }

    const updatedImage: GalleryImage = {
      ...existing,
      title: data.title.trim(),
      caption: (data.caption || '').trim(),
      category: data.category,
      url: newImageUrl,
      isFeatured: data.isFeatured !== undefined ? data.isFeatured : existing.isFeatured,
    };

    if (isSupabaseConfigured) {
      try {
        await updateImageInSupabase(id, {
          title: updatedImage.title,
          caption: updatedImage.caption,
          category: updatedImage.category,
          url: updatedImage.url,
        });
      } catch (err) {
        console.warn('Lỗi khi đồng bộ cập nhật lên Supabase:', err);
      }
    }

    const updatedList = [...currentList];
    updatedList[existingIndex] = updatedImage;

    safeSaveToLocalStorage(updatedList);
    notifyListeners(updatedList);
    return updatedImage;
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
    safeSaveToLocalStorage(updatedList);
    notifyListeners(updatedList);
    return true;
  },

  /**
   * Khôi phục lại dữ liệu mẫu gốc
   */
  async resetToDefaults(): Promise<GalleryImage[]> {
    safeSaveToLocalStorage(INITIAL_GALLERY_IMAGES);
    notifyListeners(INITIAL_GALLERY_IMAGES);
    return INITIAL_GALLERY_IMAGES;
  }
};
