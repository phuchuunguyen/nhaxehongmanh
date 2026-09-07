import React, { useState, useEffect } from 'react';
import { RouteSchedule } from '../../types';
import { routeService } from '../../services/routeService';
import { 
  Bus, 
  Plus, 
  Pencil, 
  Trash2, 
  Clock, 
  MapPin, 
  DollarSign, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle,
  X,
  RotateCcw,
  Search,
  Check
} from 'lucide-react';

export const AdminRoutesTab: React.FC = () => {
  const [routes, setRoutes] = useState<RouteSchedule[]>([]);
  const [search, setSearch] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Modal thêm tuyến
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [addOrigin, setAddOrigin] = useState('');
  const [addDestination, setAddDestination] = useState('');
  const [addDepartureTimes, setAddDepartureTimes] = useState('05:00, 10:00');
  const [addDuration, setAddDuration] = useState('3h45 phút');
  const [addBusType, setAddBusType] = useState('Limousine VIP JAC Sunray 81H-037.61');
  const [addPrice, setAddPrice] = useState(160000);
  const [addSeats, setAddSeats] = useState(9);
  const [addDistance, setAddDistance] = useState('190 km (Qua QL19)');
  const [addIsPopular, setAddIsPopular] = useState(false);

  // Modal sửa tuyến
  const [routeToEdit, setRouteToEdit] = useState<RouteSchedule | null>(null);
  const [editOrigin, setEditOrigin] = useState('');
  const [editDestination, setEditDestination] = useState('');
  const [editDepartureTimes, setEditDepartureTimes] = useState('');
  const [editDuration, setEditDuration] = useState('');
  const [editBusType, setEditBusType] = useState('');
  const [editPrice, setEditPrice] = useState(160000);
  const [editSeats, setEditSeats] = useState(9);
  const [editDistance, setEditDistance] = useState('');
  const [editIsPopular, setEditIsPopular] = useState(false);

  // Modal xác nhận xóa
  const [routeToDelete, setRouteToDelete] = useState<RouteSchedule | null>(null);

  useEffect(() => {
    const unsub = routeService.subscribe((updatedRoutes) => {
      setRoutes(updatedRoutes);
    });
    return () => unsub();
  }, []);

  const showNotification = (msg: string, isError = false) => {
    if (isError) {
      setErrorMsg(msg);
      setTimeout(() => setErrorMsg(''), 4000);
    } else {
      setSuccessMsg(msg);
      setTimeout(() => setSuccessMsg(''), 4000);
    }
  };

  // Mở modal sửa
  const handleOpenEdit = (route: RouteSchedule) => {
    setRouteToEdit(route);
    setEditOrigin(route.origin);
    setEditDestination(route.destination);
    setEditDepartureTimes(route.departureTimes.join(', '));
    setEditDuration(route.duration);
    setEditBusType(route.busType);
    setEditPrice(route.price);
    setEditSeats(route.availableSeats);
    setEditDistance(route.distance);
    setEditIsPopular(!!route.isPopular);
  };

  // Thêm tuyến mới
  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addOrigin.trim() || !addDestination.trim()) {
      showNotification('Vui lòng nhập đầy đủ Điểm đi và Điểm đến!', true);
      return;
    }

    const timesArray = addDepartureTimes
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    routeService.addRoute({
      origin: addOrigin.trim(),
      destination: addDestination.trim(),
      departureTimes: timesArray.length > 0 ? timesArray : ['05:00', '10:00'],
      duration: addDuration.trim() || '3h45 phút',
      busType: addBusType.trim() || 'Limousine VIP',
      price: Number(addPrice) || 160000,
      availableSeats: Number(addSeats) || 9,
      distance: addDistance.trim() || '190 km',
      isPopular: addIsPopular,
      active: true,
    });

    setIsAddOpen(false);
    // Reset form
    setAddOrigin('');
    setAddDestination('');
    setAddDepartureTimes('05:00, 10:00');
    showNotification('Đã thêm tuyến xe mới thành công!');
  };

  // Cập nhật tuyến
  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!routeToEdit) return;

    const timesArray = editDepartureTimes
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    routeService.updateRoute(routeToEdit.id, {
      origin: editOrigin.trim(),
      destination: editDestination.trim(),
      departureTimes: timesArray,
      duration: editDuration.trim(),
      busType: editBusType.trim(),
      price: Number(editPrice),
      availableSeats: Number(editSeats),
      distance: editDistance.trim(),
      isPopular: editIsPopular,
    });

    setRouteToEdit(null);
    showNotification('Đã cập nhật thông tin tuyến xe thành công!');
  };

  // Xóa tuyến
  const handleDeleteConfirm = () => {
    if (!routeToDelete) return;
    routeService.deleteRoute(routeToDelete.id);
    setRouteToDelete(null);
    showNotification('Đã xóa tuyến xe khỏi hệ thống!');
  };

  // Khôi phục mặc định
  const handleResetDefaults = () => {
    if (window.confirm('Bạn có chắc chắn muốn khôi phục danh sách tuyến xe về mặc định ban đầu không?')) {
      routeService.resetDefaultRoutes();
      showNotification('Đã khôi phục dữ liệu tuyến xe về mặc định!');
    }
  };

  const filteredRoutes = routes.filter(
    (r) =>
      r.origin.toLowerCase().includes(search.toLowerCase()) ||
      r.destination.toLowerCase().includes(search.toLowerCase()) ||
      r.busType.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Thông báo */}
      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs sm:text-sm font-bold flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="p-4 rounded-2xl bg-red-500/20 border border-red-500/30 text-red-300 text-xs sm:text-sm font-bold flex items-center gap-2 animate-in fade-in">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#111726] p-5 rounded-3xl border border-white/[0.08]">
        <div>
          <h3 className="text-lg font-black text-white flex items-center gap-2">
            <Bus className="w-5 h-5 text-amber-400" />
            <span>Danh Sách Tuyến Xe & Lịch Khởi Hành</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Quản lý các tuyến xe, giờ xuất bến, giá vé hiển thị trên trang chủ và bảng tìm vé.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleResetDefaults}
            className="px-3.5 py-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-slate-400 hover:text-white border border-white/[0.08] text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
            title="Khôi phục danh sách tuyến mặc định"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Khôi phục gốc</span>
          </button>

          <button
            id="admin-btn-add-route"
            onClick={() => setIsAddOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-black text-xs sm:text-sm flex items-center gap-2 shadow-lg shadow-amber-500/20 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Thêm Tuyến Mới</span>
          </button>
        </div>
      </div>

      {/* Thanh Tìm Kiếm */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-500 absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Tìm kiếm tuyến theo điểm đi, điểm đến, loại xe..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-11 pr-4 py-3 rounded-2xl bg-[#111726] border border-white/[0.08] text-white text-xs sm:text-sm placeholder-slate-500 focus:outline-none focus:border-amber-400 transition-all"
        />
      </div>

      {/* Danh Sách Tuyến Xe Dạng Thẻ */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {filteredRoutes.length === 0 ? (
          <div className="col-span-2 text-center py-16 bg-[#111726]/40 rounded-3xl border border-white/[0.06]">
            <Bus className="w-10 h-10 text-slate-600 mx-auto mb-2" />
            <p className="text-slate-400 text-sm">Không tìm thấy tuyến xe nào phù hợp.</p>
          </div>
        ) : (
          filteredRoutes.map((route) => (
            <div
              key={route.id}
              className="p-5 rounded-3xl bg-[#111726] border border-white/[0.08] hover:border-amber-400/40 shadow-xl transition-all flex flex-col justify-between"
            >
              <div>
                {/* Header card */}
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-xs font-bold px-3 py-1 rounded-xl bg-white/[0.05] border border-white/[0.08] text-slate-300">
                    {route.busType}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {route.isPopular && (
                      <span className="text-[10px] font-extrabold px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 border border-amber-500/30 uppercase">
                        Tuyến chính
                      </span>
                    )}
                    <span className="text-xs font-black text-amber-400 bg-amber-400/10 px-2.5 py-0.5 rounded-lg border border-amber-500/20">
                      {route.price.toLocaleString('vi-VN')} đ
                    </span>
                  </div>
                </div>

                {/* Điểm đi & đến */}
                <div className="space-y-2 py-1 text-xs">
                  <div className="flex items-start gap-2.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-amber-400 mt-1 shrink-0" />
                    <div>
                      <span className="text-slate-400">Khởi hành: </span>
                      <strong className="text-white font-bold">{route.origin}</strong>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-orange-400 mt-1 shrink-0" />
                    <div>
                      <span className="text-slate-400">Điểm đến: </span>
                      <strong className="text-white font-bold">{route.destination}</strong>
                    </div>
                  </div>
                </div>

                {/* Chi tiết phụ */}
                <div className="mt-3 pt-3 border-t border-white/[0.06] grid grid-cols-2 gap-2 text-[11px] text-slate-400">
                  <div>
                    <span className="text-slate-500">Giờ chạy: </span>
                    <span className="text-slate-300 font-semibold">{route.departureTimes.join(', ')}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Cự ly: </span>
                    <span className="text-slate-300">{route.distance}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Thời gian: </span>
                    <span className="text-slate-300">{route.duration}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Số ghế: </span>
                    <span className="text-slate-300">{route.availableSeats} chỗ</span>
                  </div>
                </div>
              </div>

              {/* Action buttons */}
              <div className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-end gap-2">
                <button
                  id={`btn-edit-route-${route.id}`}
                  onClick={() => handleOpenEdit(route)}
                  className="px-3.5 py-1.5 rounded-xl bg-white/[0.06] hover:bg-amber-400 hover:text-slate-950 text-slate-300 font-bold text-xs transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Chỉnh sửa</span>
                </button>

                <button
                  id={`btn-delete-route-${route.id}`}
                  onClick={() => setRouteToDelete(route)}
                  className="px-3.5 py-1.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 font-bold text-xs border border-red-500/20 transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Xóa</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* MODAL THÊM TUYẾN MỚI */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto animate-in fade-in">
          <div className="relative w-full max-w-lg bg-[#111726] border border-white/[0.12] rounded-3xl shadow-2xl p-6 text-white my-6">
            <div className="flex items-center justify-between pb-4 border-b border-white/[0.08] mb-5">
              <h4 className="text-base font-black text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-amber-400" />
                <span>Thêm Tuyến Xe Mới</span>
              </h4>
              <button
                onClick={() => setIsAddOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.08]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-300 mb-1">Điểm khởi hành (Gia Lai) *</label>
                <input
                  type="text"
                  required
                  placeholder="VD: Ia Grai, Gia Lai (32A Nguyễn Trãi - TT. Ia Kha)"
                  value={addOrigin}
                  onChange={(e) => setAddOrigin(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.12] text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">Điểm đến (Bình Định) *</label>
                <input
                  type="text"
                  required
                  placeholder="VD: Hoài Ân, Bình Định (Bồng Sơn, Phù Mỹ, Bình Dương)"
                  value={addDestination}
                  onChange={(e) => setAddDestination(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.12] text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-300 mb-1">Giờ xuất bến (cách nhau dấu phẩy)</label>
                  <input
                    type="text"
                    placeholder="VD: 05:00, 10:00"
                    value={addDepartureTimes}
                    onChange={(e) => setAddDepartureTimes(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.12] text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-300 mb-1">Giá vé (VNĐ) *</label>
                  <input
                    type="number"
                    required
                    step={10000}
                    value={addPrice}
                    onChange={(e) => setAddPrice(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.12] text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-300 mb-1">Thời gian di chuyển</label>
                  <input
                    type="text"
                    placeholder="VD: 3h45 phút"
                    value={addDuration}
                    onChange={(e) => setAddDuration(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.12] text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-300 mb-1">Cự ly</label>
                  <input
                    type="text"
                    placeholder="VD: 190 km (Qua QL19)"
                    value={addDistance}
                    onChange={(e) => setAddDistance(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.12] text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-300 mb-1">Loại xe</label>
                  <input
                    type="text"
                    value={addBusType}
                    onChange={(e) => setAddBusType(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.12] text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-300 mb-1">Số ghế nhận tối đa</label>
                  <input
                    type="number"
                    value={addSeats}
                    onChange={(e) => setAddSeats(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.12] text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="add-is-popular"
                  checked={addIsPopular}
                  onChange={(e) => setAddIsPopular(e.target.checked)}
                  className="w-4 h-4 rounded text-amber-400 cursor-pointer"
                />
                <label htmlFor="add-is-popular" className="text-slate-300 font-medium cursor-pointer">
                  Đánh dấu là tuyến chính (Hiển thị nổi bật trên trang chủ)
                </label>
              </div>

              <div className="pt-4 border-t border-white/[0.08] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-white/[0.06] text-slate-300 font-bold hover:bg-white/[0.1]"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-amber-400 text-slate-950 font-black hover:bg-amber-300 shadow-lg shadow-amber-500/20"
                >
                  Thêm Tuyến
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL SỬA TUYẾN */}
      {routeToEdit && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto animate-in fade-in">
          <div className="relative w-full max-w-lg bg-[#111726] border border-white/[0.12] rounded-3xl shadow-2xl p-6 text-white my-6">
            <div className="flex items-center justify-between pb-4 border-b border-white/[0.08] mb-5">
              <h4 className="text-base font-black text-white flex items-center gap-2">
                <Pencil className="w-4 h-4 text-amber-400" />
                <span>Chỉnh Sửa Tuyến Xe</span>
              </h4>
              <button
                onClick={() => setRouteToEdit(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.08]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-300 mb-1">Điểm khởi hành *</label>
                <input
                  type="text"
                  required
                  value={editOrigin}
                  onChange={(e) => setEditOrigin(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.12] text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">Điểm đến *</label>
                <input
                  type="text"
                  required
                  value={editDestination}
                  onChange={(e) => setEditDestination(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.12] text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-300 mb-1">Giờ xuất bến (cách nhau dấu phẩy)</label>
                  <input
                    type="text"
                    value={editDepartureTimes}
                    onChange={(e) => setEditDepartureTimes(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.12] text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-300 mb-1">Giá vé (VNĐ) *</label>
                  <input
                    type="number"
                    required
                    step={10000}
                    value={editPrice}
                    onChange={(e) => setEditPrice(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.12] text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-300 mb-1">Thời gian di chuyển</label>
                  <input
                    type="text"
                    value={editDuration}
                    onChange={(e) => setEditDuration(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.12] text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-300 mb-1">Cự ly</label>
                  <input
                    type="text"
                    value={editDistance}
                    onChange={(e) => setEditDistance(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.12] text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-300 mb-1">Loại xe</label>
                  <input
                    type="text"
                    value={editBusType}
                    onChange={(e) => setEditBusType(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.12] text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-300 mb-1">Số ghế</label>
                  <input
                    type="number"
                    value={editSeats}
                    onChange={(e) => setEditSeats(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.12] text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="edit-is-popular"
                  checked={editIsPopular}
                  onChange={(e) => setEditIsPopular(e.target.checked)}
                  className="w-4 h-4 rounded text-amber-400 cursor-pointer"
                />
                <label htmlFor="edit-is-popular" className="text-slate-300 font-medium cursor-pointer">
                  Đánh dấu là tuyến chính
                </label>
              </div>

              <div className="pt-4 border-t border-white/[0.08] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setRouteToEdit(null)}
                  className="px-4 py-2.5 rounded-xl bg-white/[0.06] text-slate-300 font-bold hover:bg-white/[0.1]"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-amber-400 text-slate-950 font-black hover:bg-amber-300 shadow-lg shadow-amber-500/20"
                >
                  Lưu Thay Đổi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL XÁC NHẬN XÓA */}
      {routeToDelete && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in">
          <div className="w-full max-w-md bg-[#111726] border border-white/[0.12] rounded-3xl shadow-2xl p-6 text-white text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-red-500/20 text-red-400 border border-red-500/30 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>
            <h4 className="text-base font-black text-white">Xác Nhận Xóa Tuyến Xe?</h4>
            <p className="text-xs text-slate-300">
              Bạn có chắc muốn xóa tuyến <strong className="text-amber-400">{routeToDelete.origin} ➔ {routeToDelete.destination}</strong>? Thao tác này sẽ xóa tuyến khỏi trang chủ ngay lập tức.
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={() => setRouteToDelete(null)}
                className="px-4 py-2.5 rounded-xl bg-white/[0.06] text-slate-300 font-bold text-xs hover:bg-white/[0.1]"
              >
                Hủy bỏ
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="px-5 py-2.5 rounded-xl bg-red-500 text-white font-bold text-xs hover:bg-red-600 shadow-lg shadow-red-500/20"
              >
                Xác Nhận Xóa
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
