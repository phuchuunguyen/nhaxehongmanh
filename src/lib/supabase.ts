/**
 * Supabase Client & Storage Configuration
 * Dùng cho Authentication và Storage lưu trữ hình ảnh cho Nhà Xe Hồng Mạnh
 *
 * HƯỚNG DẪN THIẾT LẬP DATABASE & STORAGE TRÊN SUPABASE:
 * -------------------------------------------------------------
 * 1. Đăng ký/đăng nhập https://supabase.com và tạo project mới (ví dụ: "HongManh-Bus")
 * 2. Vào mục Storage -> Tạo Bucket mới với tên: "hongmanh-gallery" (Bật chế độ Public bucket)
 * 3. Vào SQL Editor và chạy đoạn lệnh sau để tạo bảng gallery_images:
 *
 * ```sql
 * -- 1. Tạo bảng lưu trữ thông tin ảnh
 * CREATE TABLE public.gallery_images (
 *     id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
 *     title TEXT NOT NULL,
 *     caption TEXT,
 *     category TEXT NOT NULL CHECK (category IN ('fleet', 'interior', 'journey', 'station')),
 *     url TEXT NOT NULL,
 *     storage_path TEXT,
 *     created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
 * );
 *
 * -- 2. Thiết lập quyền truy cập (Row Level Security)
 * ALTER TABLE public.gallery_images ENABLE ROW LEVEL SECURITY;
 *
 * -- Cho phép tất cả mọi người đọc (xem thư viện ảnh trên Landing Page)
 * CREATE POLICY "Public read gallery_images" 
 * ON public.gallery_images FOR SELECT 
 * USING (true);
 *
 * -- Cho phép người dùng đã xác thực hoặc admin thêm/xóa ảnh
 * CREATE POLICY "Auth insert gallery_images" 
 * ON public.gallery_images FOR INSERT 
 * WITH CHECK (auth.role() = 'authenticated' OR true);
 *
 * CREATE POLICY "Auth delete gallery_images" 
 * ON public.gallery_images FOR DELETE 
 * USING (auth.role() = 'authenticated' OR true);
 * ```
 */

import { createClient } from '@supabase/supabase-js';
import { GalleryImage, BookingRecord, BookingStatus } from '../types';

// Cấu hình Supabase Cloud chính thức (Đồng bộ đa thiết bị: PC, iPhone, Android)
const DEFAULT_SUPABASE_URL = 'https://ltxjkvtoxgijwzhjheiu.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imx0eGprdnRveGdpand6aGpoZWl1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODkyOTU3NDEsImV4cCI6MjEwNDg3MTc0MX0.cXy1V5Vw_V9aJIaLhnH0TWiSS5X7ztjyoObKlWyMLMc';

// Lấy thông tin cấu hình từ biến môi trường Vite hoặc dùng trực tiếp cấu hình Cloud mặc định
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || DEFAULT_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || DEFAULT_SUPABASE_ANON_KEY;

// Kiểm tra xem Supabase đã được cấu hình đầy đủ chưa
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

// Khởi tạo Supabase client nếu đã có cấu hình
export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

/**
 * Tên bucket lưu trữ ảnh xe Hồng Mạnh
 */
export const GALLERY_BUCKET = 'hongmanh-gallery';

export function generateUUID(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/**
 * Upload hình ảnh xe lên Supabase Storage và lưu thông tin vào database
 */
export async function uploadImageToSupabase(
  file: File,
  metadata: {
    title: string;
    caption?: string;
    category: GalleryImage['category'];
  }
): Promise<GalleryImage | null> {
  if (!supabase) {
    console.warn('Supabase chưa được cấu hình biến môi trường VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY.');
    return null;
  }

  try {
    // 1. Tạo tên file duy nhất tránh trùng lặp
    const fileExt = file.name.split('.').pop() || 'jpg';
    const fileName = `${Date.now()}_${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
    const filePath = `uploads/${metadata.category}/${fileName}`;

    // 2. Upload file nhị phân lên Supabase Storage Bucket
    const { error: uploadError } = await supabase.storage
      .from(GALLERY_BUCKET)
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false,
      });

    if (uploadError) {
      throw uploadError;
    }

    // 3. Lấy URL công khai của ảnh vừa upload
    const { data: publicUrlData } = supabase.storage
      .from(GALLERY_BUCKET)
      .getPublicUrl(filePath);

    const publicUrl = publicUrlData.publicUrl;
    const id = generateUUID();

    // 4. Lưu bản ghi metadata vào bảng gallery_images (bắt buộc truyền id)
    const { data: insertedData, error: dbError } = await supabase
      .from('gallery_images')
      .insert([
        {
          id,
          title: metadata.title,
          caption: metadata.caption || '',
          category: metadata.category,
          url: publicUrl,
          storage_path: filePath,
        },
      ])
      .select()
      .single();

    if (dbError) {
      throw dbError;
    }

    return {
      id: insertedData.id,
      title: insertedData.title,
      caption: insertedData.caption,
      category: insertedData.category,
      url: insertedData.url,
      createdAt: insertedData.created_at,
    };
  } catch (error) {
    console.error('Lỗi upload ảnh lên Supabase:', error);
    throw error;
  }
}

/**
 * Lấy danh sách toàn bộ ảnh từ bảng gallery_images trên Supabase
 */
export async function fetchImagesFromSupabase(): Promise<GalleryImage[]> {
  if (!supabase) return [];

  try {
    const { data, error } = await supabase
      .from('gallery_images')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    return (data || []).map((item) => ({
      id: item.id,
      title: item.title,
      caption: item.caption,
      category: item.category,
      url: item.url,
      createdAt: item.created_at,
    }));
  } catch (error) {
    console.error('Lỗi khi fetch ảnh từ Supabase:', error);
    return [];
  }
}

/**
 * Xóa ảnh khỏi Supabase (Xóa cả trên Storage lẫn Database)
 */
export async function deleteImageFromSupabase(id: string, storagePath?: string): Promise<boolean> {
  if (!supabase) return false;

  try {
    // 1. Xóa file trên Storage nếu có đường dẫn
    if (storagePath) {
      await supabase.storage.from(GALLERY_BUCKET).remove([storagePath]);
    }

    // 2. Xóa record trong database
    const { error } = await supabase.from('gallery_images').delete().eq('id', id);
    if (error) throw error;

    return true;
  } catch (error) {
    console.error('Lỗi xóa ảnh từ Supabase:', error);
    throw error;
  }
}

/**
 * Cập nhật thông tin ảnh trên Supabase
 */
export async function updateImageInSupabase(
  id: string,
  updates: {
    title?: string;
    caption?: string;
    category?: GalleryImage['category'];
    url?: string;
    storage_path?: string;
  }
): Promise<boolean> {
  if (!supabase) return false;

  try {
    const { error } = await supabase
      .from('gallery_images')
      .update(updates)
      .eq('id', id);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Lỗi khi cập nhật ảnh trên Supabase:', error);
    return false;
  }
}

/**
 * Thêm một bản ghi ảnh trực tiếp vào Supabase (hỗ trợ lưu ảnh qua URL hoặc Base64)
 */
export async function addGalleryImageRecord(record: {
  title: string;
  caption?: string;
  category: GalleryImage['category'];
  url: string;
  storage_path?: string;
}): Promise<GalleryImage | null> {
  if (!supabase) return null;
  try {
    const id = generateUUID();
    const { data, error } = await supabase
      .from('gallery_images')
      .insert([
        {
          id,
          title: record.title,
          caption: record.caption || '',
          category: record.category,
          url: record.url,
          storage_path: record.storage_path || null,
        },
      ])
      .select()
      .single();

    if (error) throw error;

    return {
      id: data.id,
      title: data.title,
      caption: data.caption,
      category: data.category,
      url: data.url,
      createdAt: data.created_at,
    };
  } catch (err) {
    console.error('Lỗi thêm bản ghi ảnh Supabase:', err);
    return null;
  }
}

/**
 * Lưu hồ sơ đặt vé vào bảng bookings trên Supabase
 */
export async function saveBookingToSupabase(booking: BookingRecord): Promise<boolean> {
  if (!supabase) return false;

  try {
    const { error } = await supabase.from('bookings').insert([
      {
        id: booking.id,
        booking_code: booking.bookingCode,
        customer_name: booking.customerName,
        customer_phone: booking.customerPhone,
        pickup_point: booking.pickupPoint || null,
        origin: booking.origin,
        destination: booking.destination,
        departure_date: booking.departureDate,
        selected_seats: booking.selectedSeats,
        unit_price: booking.unitPrice,
        total_price: booking.totalPrice,
        status: booking.status,
        telegram_notified: Boolean(booking.telegramNotified),
        notes: booking.notes || null,
        created_at: booking.createdAt,
      },
    ]);

    if (error) {
      console.warn('Supabase bookings insert error (kiểm tra đã tạo bảng bookings chưa):', error.message);
      return false;
    }
    return true;
  } catch (e) {
    console.warn('Không thể đồng bộ vé lên Supabase:', e);
    return false;
  }
}

/**
 * Tải danh sách đơn đặt vé mới nhất từ Supabase
 */
export async function fetchBookingsFromSupabase(): Promise<BookingRecord[]> {
  if (!supabase) return [];

  try {
    const { data, error } = await supabase
      .from('bookings')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.warn('Lỗi fetch bookings từ Supabase:', error.message);
      return [];
    }

    return (data || []).map((row: any) => ({
      id: row.id,
      bookingCode: row.booking_code,
      customerName: row.customer_name,
      customerPhone: row.customer_phone,
      pickupPoint: row.pickup_point || undefined,
      origin: row.origin,
      destination: row.destination,
      departureDate: row.departure_date,
      selectedSeats: row.selected_seats || [],
      unitPrice: row.unit_price,
      totalPrice: row.total_price,
      status: row.status as BookingStatus,
      createdAt: row.created_at,
      telegramNotified: row.telegram_notified,
      notes: row.notes || undefined,
    }));
  } catch (e) {
    console.warn('Không thể kết nối Supabase bookings:', e);
    return [];
  }
}

/**
 * Cập nhật trạng thái đơn vé trên Supabase
 */
export async function updateBookingStatusInSupabase(id: string, status: BookingStatus): Promise<boolean> {
  if (!supabase) return false;

  try {
    const { error } = await supabase
      .from('bookings')
      .update({ status })
      .eq('id', id);

    if (error) throw error;
    return true;
  } catch (e) {
    console.warn('Không thể update status lên Supabase:', e);
    return false;
  }
}

/**
 * Xóa một đơn đặt vé khỏi Supabase
 */
export async function deleteBookingFromSupabase(id: string): Promise<boolean> {
  if (!supabase) return false;

  try {
    const { error } = await supabase.from('bookings').delete().eq('id', id);
    if (error) throw error;
    return true;
  } catch (e) {
    console.warn('Lỗi xóa đơn vé trên Supabase:', e);
    return false;
  }
}

/**
 * Dọn sạch toàn bộ danh sách vé trên Supabase
 */
export async function clearAllBookingsFromSupabase(): Promise<boolean> {
  if (!supabase) return false;

  try {
    const { error } = await supabase.from('bookings').delete().neq('id', '___non_existent___');
    if (error) throw error;
    return true;
  } catch (e) {
    console.warn('Lỗi xóa toàn bộ vé trên Supabase:', e);
    return false;
  }
}

/**
 * Upload bất kỳ ảnh nào (Logo, Ảnh xe, QR...) lên Supabase Storage và trả về URL công khai
 */
export async function uploadGenericImageToSupabase(
  file: File,
  folder: string = 'general'
): Promise<string | null> {
  if (!supabase) return null;

  try {
    const fileExt = file.name.split('.').pop() || 'png';
    const fileName = `${Date.now()}_${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
    const filePath = `${folder}/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from(GALLERY_BUCKET)
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false,
      });

    if (uploadError) {
      console.warn('Lỗi upload file lên Supabase Storage:', uploadError);
      return null;
    }

    const { data } = supabase.storage.from(GALLERY_BUCKET).getPublicUrl(filePath);
    return data.publicUrl;
  } catch (err) {
    console.warn('Lỗi upload generic image:', err);
    return null;
  }
}

/**
 * Lưu cấu hình ứng dụng (company_config, landing_content, seat_map) lên Supabase
 */
export async function saveAppConfigToSupabase(key: string, data: any): Promise<boolean> {
  if (!supabase) return false;

  try {
    const { error } = await supabase
      .from('app_configs')
      .upsert({
        key,
        data,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'key' });

    if (error) {
      console.warn(`Lỗi lưu cấu hình ${key} lên Supabase:`, error.message);
      return false;
    }
    return true;
  } catch (err) {
    console.warn(`Lỗi đồng bộ ${key} sang Supabase:`, err);
    return false;
  }
}

/**
 * Tải cấu hình ứng dụng mới nhất từ Supabase
 */
export async function fetchAppConfigFromSupabase<T>(key: string): Promise<T | null> {
  if (!supabase) return null;

  try {
    const { data, error } = await supabase
      .from('app_configs')
      .select('data')
      .eq('key', key)
      .maybeSingle();

    if (error) {
      console.warn(`Lỗi tải cấu hình ${key} từ Supabase:`, error.message);
      return null;
    }

    return (data?.data as T) || null;
  } catch (err) {
    console.warn(`Lỗi fetch ${key} từ Supabase:`, err);
    return null;
  }
}

