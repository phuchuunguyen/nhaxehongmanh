import React, { useState, useEffect } from 'react';
import { RouteStop } from '../../types';
import { routeService } from '../../services/routeService';
import { 
  Navigation, 
  Plus, 
  Pencil, 
  Trash2, 
  Clock, 
  MapPin, 
  CheckCircle2, 
  AlertCircle,
  X,
  RotateCcw 
} from 'lucide-react';

export const AdminStopsTab: React.FC = () => {
  const [stops, setStops] = useState<RouteStop[]>([]);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Add modal state
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [addName, setAddName] = useState('');
  const [addTime, setAddTime] = useState('');
  const [addNote, setAddNote] = useState('');

  // Edit modal state
  const [stopToEdit, setStopToEdit] = useState<RouteStop | null>(null);
  const [editName, setEditName] = useState('');
  const [editTime, setEditTime] = useState('');
  const [editNote, setEditNote] = useState('');

  // Delete modal state
  const [stopToDelete, setStopToDelete] = useState<RouteStop | null>(null);

  useEffect(() => {
    const unsub = routeService.subscribe((_, updatedStops) => {
      setStops(updatedStops);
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

  const handleOpenEdit = (stop: RouteStop) => {
    setStopToEdit(stop);
    setEditName(stop.name);
    setEditTime(stop.time);
    setEditNote(stop.note);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addName.trim() || !addTime.trim()) {
      showNotification('Vui lòng nhập tên trạm và mốc giờ đón!', true);
      return;
    }

    routeService.addStop({
      name: addName.trim(),
      time: addTime.trim(),
      note: addNote.trim(),
    });

    setIsAddOpen(false);
    setAddName('');
    setAddTime('');
    setAddNote('');
    showNotification('Đã thêm trạm dừng mới vào lộ trình Quốc Lộ 19!');
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!stopToEdit) return;

    routeService.updateStop(stopToEdit.id, {
      name: editName.trim(),
      time: editTime.trim(),
      note: editNote.trim(),
    });

    setStopToEdit(null);
    showNotification('Đã cập nhật thông tin trạm dừng thành công!');
  };

  const handleDeleteConfirm = () => {
    if (!stopToDelete) return;
    routeService.deleteStop(stopToDelete.id);
    setStopToDelete(null);
    showNotification('Đã xóa trạm dừng khỏi lộ trình!');
  };

  const handleResetDefaults = () => {
    if (window.confirm('Bạn có chắc muốn khôi phục danh sách trạm dừng QL19 về mặc định?')) {
      routeService.resetDefaultStops();
      showNotification('Đã khôi phục các trạm dừng về mặc định!');
    }
  };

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

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#111726] p-5 rounded-3xl border border-white/[0.08]">
        <div>
          <h3 className="text-lg font-black text-white flex items-center gap-2">
            <Navigation className="w-5 h-5 text-amber-400" />
            <span>Quản Lý Lộ Trình & Điểm Dừng Dọc Quốc Lộ 19</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Các mốc đón trả hiển thị trực tiếp trên sơ đồ hành trình ở trang chủ.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleResetDefaults}
            className="px-3.5 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-slate-400 hover:text-white border border-white/[0.08] text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Khôi phục gốc</span>
          </button>

          <button
            onClick={() => setIsAddOpen(true)}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-black text-xs sm:text-sm flex items-center gap-2 shadow-lg shadow-amber-500/20 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Thêm Điểm Dừng</span>
          </button>
        </div>
      </div>

      {/* Danh Sách Trạm Dừng */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {stops.map((stop, idx) => (
          <div
            key={stop.id}
            className="p-5 rounded-3xl bg-[#111726] border border-white/[0.08] hover:border-amber-400/40 shadow-xl transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-white/[0.06] text-slate-400">
                  Điểm #{idx + 1}
                </span>
                <span className="text-xs font-black text-amber-400 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {stop.time}
                </span>
              </div>

              <h4 className="text-base font-black text-white">{stop.name}</h4>
              <p className="text-xs text-slate-400 mt-1">{stop.note}</p>
            </div>

            <div className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-end gap-2">
              <button
                onClick={() => handleOpenEdit(stop)}
                className="p-2 rounded-xl bg-white/[0.06] hover:bg-amber-400 hover:text-slate-950 text-slate-300 transition-all cursor-pointer"
                title="Chỉnh sửa điểm dừng"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setStopToDelete(stop)}
                className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-all cursor-pointer"
                title="Xóa điểm dừng"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* MODAL THÊM TRẠM */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in">
          <div className="w-full max-w-md bg-[#111726] border border-white/[0.12] rounded-3xl shadow-2xl p-6 text-white space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
              <h4 className="text-base font-black text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-amber-400" />
                <span>Thêm Điểm Dừng Mới</span>
              </h4>
              <button onClick={() => setIsAddOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-300 mb-1">Tên trạm dừng *</label>
                <input
                  type="text"
                  required
                  placeholder="VD: Đèo An Khê"
                  value={addName}
                  onChange={(e) => setAddName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.12] text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">Mốc giờ đón dự kiến *</label>
                <input
                  type="text"
                  required
                  placeholder="VD: 07:15"
                  value={addTime}
                  onChange={(e) => setAddTime(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.12] text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">Ghi chú điểm đón</label>
                <input
                  type="text"
                  placeholder="VD: Trạm dừng chân ẩm thực cơm lam gà nướng"
                  value={addNote}
                  onChange={(e) => setAddNote(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.12] text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="pt-3 border-t border-white/[0.08] flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="px-4 py-2 rounded-xl bg-white/[0.06] text-slate-300 font-bold"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-400 text-slate-950 font-black hover:bg-amber-300 shadow-lg shadow-amber-500/20"
                >
                  Thêm Điểm Dừng
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL SỬA TRẠM */}
      {stopToEdit && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in">
          <div className="w-full max-w-md bg-[#111726] border border-white/[0.12] rounded-3xl shadow-2xl p-6 text-white space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
              <h4 className="text-base font-black text-white flex items-center gap-2">
                <Pencil className="w-4 h-4 text-amber-400" />
                <span>Sửa Điểm Dừng</span>
              </h4>
              <button onClick={() => setStopToEdit(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-300 mb-1">Tên trạm dừng *</label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.12] text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">Mốc giờ đón dự kiến *</label>
                <input
                  type="text"
                  required
                  value={editTime}
                  onChange={(e) => setEditTime(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.12] text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">Ghi chú điểm đón</label>
                <input
                  type="text"
                  value={editNote}
                  onChange={(e) => setEditNote(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.12] text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="pt-3 border-t border-white/[0.08] flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setStopToEdit(null)}
                  className="px-4 py-2 rounded-xl bg-white/[0.06] text-slate-300 font-bold"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-400 text-slate-950 font-black hover:bg-amber-300 shadow-lg shadow-amber-500/20"
                >
                  Lưu Thay Đổi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL XÓA TRẠM */}
      {stopToDelete && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in">
          <div className="w-full max-w-sm bg-[#111726] border border-white/[0.12] rounded-3xl shadow-2xl p-6 text-white text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-red-500/20 text-red-400 border border-red-500/30 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>
            <h4 className="text-base font-black text-white">Xóa Điểm Dừng Này?</h4>
            <p className="text-xs text-slate-300">
              Bạn có chắc muốn xóa trạm <strong className="text-amber-400">{stopToDelete.name}</strong>?
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={() => setStopToDelete(null)}
                className="px-4 py-2 rounded-xl bg-white/[0.06] text-slate-300 font-bold text-xs"
              >
                Hủy bỏ
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="px-5 py-2 rounded-xl bg-red-500 text-white font-bold text-xs hover:bg-red-600"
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
