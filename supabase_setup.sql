-- ==============================================================================
-- HỆ THỐNG CƠ SỞ DỮ LIỆU CLOUD SUPABASE - NHÀ XE HỒNG MẠNH
-- Hướng dẫn: Mở Supabase -> SQL Editor -> Tạo "New Query" -> Dán toàn bộ file này -> Bấm "RUN"
-- ==============================================================================

-- 1. BẢNG THƯ VIỆN HÌNH ẢNH (gallery_images)
CREATE TABLE IF NOT EXISTS public.gallery_images (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    caption TEXT,
    category TEXT NOT NULL DEFAULT 'fleet',
    url TEXT NOT NULL,
    storage_path TEXT,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    is_featured BOOLEAN DEFAULT false
);

-- Bật Row Level Security (RLS)
ALTER TABLE public.gallery_images ENABLE ROW LEVEL SECURITY;

-- Tạo chính sách phân quyền cho phép xem & quản lý ảnh
DROP POLICY IF EXISTS "Cho phép xem ảnh công khai" ON public.gallery_images;
CREATE POLICY "Cho phép xem ảnh công khai"
    ON public.gallery_images FOR SELECT
    TO anon, authenticated
    USING (true);

DROP POLICY IF EXISTS "Cho phép thêm ảnh" ON public.gallery_images;
CREATE POLICY "Cho phép thêm ảnh"
    ON public.gallery_images FOR INSERT
    TO anon, authenticated
    WITH CHECK (true);

DROP POLICY IF EXISTS "Cho phép sửa ảnh" ON public.gallery_images;
CREATE POLICY "Cho phép sửa ảnh"
    ON public.gallery_images FOR UPDATE
    TO anon, authenticated
    USING (true)
    WITH CHECK (true);

DROP POLICY IF EXISTS "Cho phép xóa ảnh" ON public.gallery_images;
CREATE POLICY "Cho phép xóa ảnh"
    ON public.gallery_images FOR DELETE
    TO anon, authenticated
    USING (true);

-- 2. BẢNG ĐƠN ĐẶT VÉ CỦA KHÁCH (bookings)
CREATE TABLE IF NOT EXISTS public.bookings (
    id TEXT PRIMARY KEY,
    booking_code TEXT NOT NULL,
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    pickup_point TEXT,
    origin TEXT NOT NULL,
    destination TEXT NOT NULL,
    departure_date TEXT NOT NULL,
    selected_seats JSONB NOT NULL DEFAULT '[]'::jsonb,
    unit_price NUMERIC NOT NULL DEFAULT 160000,
    total_price NUMERIC NOT NULL DEFAULT 160000,
    status TEXT NOT NULL DEFAULT 'pending',
    telegram_notified BOOLEAN DEFAULT false,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Bật Row Level Security (RLS)
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

-- Tạo chính sách phân quyền cho phép khách đặt vé và admin quản lý
DROP POLICY IF EXISTS "Cho phép đọc danh sách vé" ON public.bookings;
CREATE POLICY "Cho phép đọc danh sách vé"
    ON public.bookings FOR SELECT
    TO anon, authenticated
    USING (true);

DROP POLICY IF EXISTS "Cho phép khách đặt vé mới" ON public.bookings;
CREATE POLICY "Cho phép khách đặt vé mới"
    ON public.bookings FOR INSERT
    TO anon, authenticated
    WITH CHECK (true);

DROP POLICY IF EXISTS "Cho phép cập nhật trạng thái vé" ON public.bookings;
CREATE POLICY "Cho phép cập nhật trạng thái vé"
    ON public.bookings FOR UPDATE
    TO anon, authenticated
    USING (true)
    WITH CHECK (true);

DROP POLICY IF EXISTS "Cho phép xóa đơn vé" ON public.bookings;
CREATE POLICY "Cho phép xóa đơn vé"
    ON public.bookings FOR DELETE
    TO anon, authenticated
    USING (true);

-- 3. BẢNG CẤU HÌNH ĐỒNG BỘ TOÀN HỆ THỐNG (app_configs)
-- Quản lý: Cài đặt nhà xe (company_config), Nội dung trang chủ (landing_content), Sơ đồ 16 ghế (seat_map)
CREATE TABLE IF NOT EXISTS public.app_configs (
    key TEXT PRIMARY KEY,
    data JSONB NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Bật Row Level Security (RLS)
ALTER TABLE public.app_configs ENABLE ROW LEVEL SECURITY;

-- Tạo chính sách phân quyền cho cấu hình
DROP POLICY IF EXISTS "Cho phép đọc cấu hình hệ thống" ON public.app_configs;
CREATE POLICY "Cho phép đọc cấu hình hệ thống"
    ON public.app_configs FOR SELECT
    TO anon, authenticated
    USING (true);

DROP POLICY IF EXISTS "Cho phép thêm hoặc cập nhật cấu hình" ON public.app_configs;
CREATE POLICY "Cho phép thêm hoặc cập nhật cấu hình"
    ON public.app_configs FOR INSERT
    TO anon, authenticated
    WITH CHECK (true);

DROP POLICY IF EXISTS "Cho phép cập nhật cấu hình hệ thống" ON public.app_configs;
CREATE POLICY "Cho phép cập nhật cấu hình hệ thống"
    ON public.app_configs FOR UPDATE
    TO anon, authenticated
    USING (true)
    WITH CHECK (true);

-- 4. KHỞI TẠO BUCKET LƯU TRỮ HÌNH ẢNH CLOUD (hongmanh-gallery)
INSERT INTO storage.buckets (id, name, public)
VALUES ('hongmanh-gallery', 'hongmanh-gallery', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Phân quyền Storage: Cho phép xem ảnh công khai
DROP POLICY IF EXISTS "Cho phép xem ảnh Storage công khai" ON storage.objects;
CREATE POLICY "Cho phép xem ảnh Storage công khai"
    ON storage.objects FOR SELECT
    TO anon, authenticated
    USING (bucket_id = 'hongmanh-gallery');

-- Phân quyền Storage: Cho phép tải ảnh lên (Logo, QR, Xe, Góc nhìn...)
DROP POLICY IF EXISTS "Cho phép upload ảnh lên Storage" ON storage.objects;
CREATE POLICY "Cho phép upload ảnh lên Storage"
    ON storage.objects FOR INSERT
    TO anon, authenticated
    WITH CHECK (bucket_id = 'hongmanh-gallery');

-- Phân quyền Storage: Cho phép sửa ảnh Storage" ON storage.objects;
CREATE POLICY "Cho phép sửa ảnh Storage"
    ON storage.objects FOR UPDATE
    TO anon, authenticated
    USING (bucket_id = 'hongmanh-gallery')
    WITH CHECK (bucket_id = 'hongmanh-gallery');

-- Phân quyền Storage: Cho phép xóa ảnh
DROP POLICY IF EXISTS "Cho phép xóa ảnh Storage" ON storage.objects;
CREATE POLICY "Cho phép xóa ảnh Storage"
    ON storage.objects FOR DELETE
    TO anon, authenticated
    USING (bucket_id = 'hongmanh-gallery');

-- ==============================================================================
-- HOÀN TẤT CÀI ĐẶT CƠ SỞ DỮ LIỆU SUPABASE CLOUD CHO NHÀ XE HỒNG MẠNH!
-- ==============================================================================
