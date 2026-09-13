# 🚀 HƯỚNG DẪN BÀN GIAO & KÍCH HOẠT ĐỒNG BỘ CLOUD SUPABASE (DÀNH CHO CHỦ XE / BÊN TIẾP NHẬN)

Website **Nhà Xe Hồng Mạnh** đã được lập trình sẵn toàn bộ tính năng đồng bộ thời gian thực đa thiết bị (Máy tính, Điện thoại iPhone, Android, iPad). 

Khi Quản trị viên tải ảnh xe, thay đổi logo, cập nhật giá vé, chỉnh sửa sơ đồ 16 ghế hay khi khách đặt vé, dữ liệu sẽ **tự động cập nhật tức thì đến tất cả điện thoại của khách hàng trên toàn quốc**.

Chỉ cần thực hiện **3 bước đơn giản (mất khoảng 3 phút, miễn phí 100% trọn đời)** dưới đây:

---

## BƯỚC 1: TẠO DỰ ÁN SUPABASE MIỄN PHÍ
1. Truy cập trang chủ: **[https://supabase.com](https://supabase.com)**
2. Bấm **"Start your project"** hoặc **"Sign In"** (Đăng nhập bằng tài khoản GitHub hoặc Google Gmail).
3. Bấm **"New Project"**:
   - **Name**: `nhaxehongmanh` (hoặc tên tùy thích)
   - **Database Password**: Nhập mật khẩu bất kỳ và ghi nhớ lại
   - **Region**: Chọn **`Singapore (ap-southeast-1)`** (gần Việt Nam nhất để tải nhanh nhất)
   - **Pricing Plan**: Chọn **Free Plan (Miễn phí 100%)**
4. Bấm **"Create new project"** và chờ khoảng 1 - 2 phút để hệ thống khởi tạo máy chủ.

---

## BƯỚC 2: CHẠY LỆNH KHỞI TẠO CƠ SỞ DỮ LIỆU (1-CLICK)
1. Ở thanh menu bên trái màn hình Supabase, bấm vào biểu tượng **SQL Editor** (hoặc hình cái bảng/dấu nhắc lệnh `>_`).
2. Bấm nút **"New query"** (Tạo truy vấn mới).
3. Mở file **`supabase_setup.sql`** có sẵn trong thư mục mã nguồn website, **sao chép toàn bộ nội dung** và dán vào ô soạn thảo.
4. Bấm nút **"Run"** (hoặc phím tắt `Ctrl + Enter` / `Cmd + Enter`).
5. Khi thấy thông báo màu xanh lá cây `Success. No rows returned` là đã khởi tạo thành công 100%:
   - Bảng ảnh `gallery_images`
   - Bảng đặt vé `bookings`
   - Bảng đồng bộ cài đặt `app_configs`
   - Thư mục lưu trữ hình ảnh đám mây `hongmanh-gallery`

---

## BƯỚC 3: DÁN 2 MÃ KẾT NỐI VÀO VERCEL ĐỂ HOÀN TẤT
1. Trên Supabase, bấm vào biểu tượng **Project Settings** (bánh răng cài đặt góc dưới bên trái) -> Chọn mục **"API"**.
2. Tìm 2 thông số:
   - **Project URL**: Có dạng `https://xxxxxxxxxxxxxxxx.supabase.co`
   - **Project API Keys**: Copy dòng mã **`anon` / `public`** (dòng khóa công khai).
3. Truy cập vào trang quản lý dự án trên **Vercel** ([vercel.com](https://vercel.com)):
   - Vào **Settings** -> **Environment Variables**.
   - Thêm biến thứ 1:
     - **Key**: `VITE_SUPABASE_URL`
     - **Value**: Dán URL ở trên vào.
   - Thêm biến thứ 2:
     - **Key**: `VITE_SUPABASE_ANON_KEY`
     - **Value**: Dán dòng mã `anon` key ở trên vào.
   - Bấm **Save**.
4. Vào mục **Deployments** trên Vercel -> Bấm dấu 3 chấm cạnh bản deploy mới nhất -> Chọn **Redeploy**.

---

## 🎉 KẾT QUẢ ĐẠT ĐƯỢC
- Từ thời điểm này, toàn bộ ảnh mới tải lên (Logo, ảnh xe, ảnh trần LED, ảnh khoang ghế VIP, mã QR thanh toán) sẽ được lưu trữ vĩnh viễn trên Cloud với đường dẫn HTTPS siêu tốc.
- Bất kỳ ai vào website từ điện thoại hay máy tính đều thấy ngay lập tức hình ảnh và nội dung mới nhất, không bao giờ bị lỗi hiển thị dữ liệu cũ!
