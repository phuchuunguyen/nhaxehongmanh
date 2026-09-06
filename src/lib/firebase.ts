/**
 * Firebase Client & Cloud Storage Configuration (Phương án thay thế / Dự phòng)
 * Hướng dẫn cấu hình Firebase cho Nhà Xe Hồng Mạnh
 *
 * HƯỚNG DẪN THIẾT LẬP:
 * 1. Truy cập https://console.firebase.google.com tạo project
 * 2. Bật dịch vụ Firestore Database và Cloud Storage
 * 3. Điền cấu hình vào các biến môi trường VITE_FIREBASE_*
 */

export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyMockKeyForTemplate",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "hongmanh-bus.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "hongmanh-bus",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "hongmanh-bus.appspot.com",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "1234567890",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:1234567890:web:abcdef123456"
};

export const isFirebaseConfigured = Boolean(
  import.meta.env.VITE_FIREBASE_API_KEY && 
  import.meta.env.VITE_FIREBASE_PROJECT_ID
);

/**
 * Storage Rules mẫu cho Firebase Cloud Storage (storage.rules):
 *
 * rules_version = '2';
 * service firebase.storage {
 *   match /b/{bucket}/o {
 *     match /gallery/{allPaths=**} {
 *       allow read: if true; // Cho phép khách xem ảnh công khai
 *       allow write: if request.auth != null; // Chỉ admin đăng nhập mới được upload
 *     }
 *   }
 * }
 */
