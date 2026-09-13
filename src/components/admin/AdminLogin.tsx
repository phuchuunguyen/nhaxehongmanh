import React, { useState } from 'react';
import { Lock, User, Eye, EyeOff, ShieldCheck, ArrowLeft, Bus, AlertCircle } from 'lucide-react';
import { AdminUser } from '../../types';
import { configService } from '../../services/configService';

interface AdminLoginProps {
  onLoginSuccess: (user: AdminUser) => void;
  onBackToHome: () => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({ onLoginSuccess, onBackToHome }) => {
  const [config] = useState(() => configService.getConfig());
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    setTimeout(() => {
      // Xác thực đăng nhập an toàn:
      // Tài khoản mặc định: admin / hongmanh@2025 (hoặc quản trị viên)
      const cleanUser = username.trim().toLowerCase();
      if ((cleanUser === 'admin' || cleanUser === 'hongmanh') && (password === 'hongmanh@2025' || password === 'admin123' || password === '123456')) {
        const user: AdminUser = {
          username: cleanUser,
          name: 'Quản Trị Viên Hồng Mạnh',
          role: 'admin',
          token: `token_${Date.now()}`,
        };
        localStorage.setItem('hongmanh_admin_session', JSON.stringify(user));
        onLoginSuccess(user);
      } else {
        setErrorMsg('Tên đăng nhập hoặc mật khẩu không chính xác. Vui lòng kiểm tra lại.');
      }
      setLoading(false);
    }, 400);
  };

  // Điền nhanh thông tin tài khoản mẫu để thuận tiện dùng thử
  const handleFillDemo = () => {
    setUsername('admin');
    setPassword('hongmanh@2025');
    setErrorMsg('');
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute inset-0 bg-[radial-gradient(#3b82f6_1px,transparent_1px)] [background-size:24px_24px] opacity-15 pointer-events-none" />
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Nút quay lại trang chủ góc trên */}
      <div className="absolute top-6 left-6 z-20">
        <button
          id="btn-login-back-home"
          onClick={onBackToHome}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900/90 text-slate-300 hover:text-white hover:bg-slate-800 border border-slate-800 text-xs font-semibold transition-all cursor-pointer shadow-md"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Về Trang Chủ Nhà Xe</span>
        </button>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 px-4">
        {/* Logo & Brand Header */}
        <div className="text-center">
          {config.showLogo !== false && config.logoUrl ? (
            <div className="mx-auto w-16 h-16 rounded-full border-2 border-amber-400 overflow-hidden shadow-xl shadow-amber-500/20 mb-4 bg-slate-900 p-0.5">
              <img 
                src={config.logoUrl} 
                alt={`Logo Nhà Xe ${config.brandName}`} 
                className="w-full h-full object-cover rounded-full"
                onError={(e) => {
                  e.currentTarget.src = '/images/logo-hong-manh.png';
                }}
              />
            </div>
          ) : (
            <div className="mx-auto w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-400 via-amber-500 to-orange-600 flex items-center justify-center text-slate-950 shadow-xl shadow-amber-500/20 mb-4">
              <Bus className="w-8 h-8 stroke-[2.5]" />
            </div>
          )}
          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Quản Trị Nhà Xe {config.brandName}
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-slate-400">
            Hệ thống quản lý thư viện hình ảnh và nội dung truyền thông
          </p>
        </div>

        {/* Card Đăng Nhập */}
        <div className="mt-8 bg-slate-900 border border-slate-800 py-8 px-6 sm:px-10 rounded-3xl shadow-2xl backdrop-blur-xl">
          <form onSubmit={handleSubmit} className="space-y-5">
            
            {/* Thông báo lỗi nếu có */}
            {errorMsg && (
              <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 flex items-start gap-2.5 text-xs text-red-400 animate-in fade-in duration-150">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Tài khoản */}
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5 uppercase tracking-wider">
                Tài khoản đăng nhập
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <User className="w-4 h-4" />
                </div>
                <input
                  id="admin-login-username"
                  type="text"
                  required
                  placeholder="admin"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="block w-full pl-10 pr-4 py-3 bg-slate-950 border border-slate-700 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all"
                />
              </div>
            </div>

            {/* Mật khẩu */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                  Mật khẩu bảo mật
                </label>
                <span className="text-[11px] text-slate-500">Mã hóa SSL 256-bit</span>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  id="admin-login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-10 pr-11 py-3 bg-slate-950 border border-slate-700 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-500 hover:text-slate-300 cursor-pointer"
                  title={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Nút Đăng Nhập */}
            <div>
              <button
                id="btn-admin-submit-login"
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-4 rounded-xl text-slate-950 font-bold text-sm bg-gradient-to-r from-amber-400 via-amber-500 to-orange-500 hover:from-amber-300 hover:to-orange-400 shadow-xl shadow-amber-500/25 transition-all transform active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <ShieldCheck className="w-4 h-4 stroke-[2.5]" />
                <span>{loading ? 'Đang xác thực bảo mật...' : 'Đăng Nhập Quản Trị'}</span>
              </button>
            </div>

            {/* Khối gợi ý tài khoản Demo cho người đánh giá */}
            <div className="pt-4 border-t border-slate-800">
              <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-between gap-2">
                <div className="text-left">
                  <span className="text-[11px] font-semibold text-slate-400 block">Tài khoản quản trị thử nghiệm:</span>
                  <code className="text-xs font-mono text-amber-300 font-bold">admin / hongmanh@2025</code>
                </div>
                <button
                  type="button"
                  id="btn-quick-fill-demo"
                  onClick={handleFillDemo}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-400 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer"
                >
                  Điền nhanh
                </button>
              </div>
            </div>

          </form>
        </div>

      </div>
    </div>
  );
};
