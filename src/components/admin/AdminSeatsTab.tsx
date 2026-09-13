import React, { useState, useEffect } from 'react';
import { VehicleSeat, SeatMapConfig } from '../../types';
import { seatService } from '../../services/seatService';
import {
  Armchair,
  Plus,
  Pencil,
  Trash2,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Wrench,
  Bus,
  Save,
  X,
  Eye
} from 'lucide-react';

export const AdminSeatsTab: React.FC = () => {
  const [seatConfig, setSeatConfig] = useState<SeatMapConfig>(() => seatService.getSeatConfig());
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Form chỉnh sửa thông tin chung
  const [title, setTitle] = useState(seatConfig.title);
  const [subtitle, setSubtitle] = useState(seatConfig.subtitle || '');
  const [driverCabinLabel, setDriverCabinLabel] = useState(seatConfig.driverCabinLabel || 'Buồng lái tài xế & Cửa kính trước');
  const [doorLabel, setDoorLabel] = useState(seatConfig.doorLabel || 'Cửa lên xuống');
  const [isEditingGeneral, setIsEditingGeneral] = useState(false);

  // Modal Thêm ghế
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newSeatId, setNewSeatId] = useState('');
  const [newSeatName, setNewSeatName] = useState('');
  const [newSeatRow, setNewSeatRow] = useState('Khoang giữa');

  // Modal Sửa ghế
  const [editingSeat, setEditingSeat] = useState<VehicleSeat | null>(null);
  const [editSeatId, setEditSeatId] = useState('');
  const [editSeatName, setEditSeatName] = useState('');
  const [editSeatRow, setEditSeatRow] = useState('');
  const [editSeatMaintenance, setEditSeatMaintenance] = useState(false);

  useEffect(() => {
    const unsub = seatService.subscribe((sc) => {
      setSeatConfig(sc);
      setTitle(sc.title);
      setSubtitle(sc.subtitle || '');
      setDriverCabinLabel(sc.driverCabinLabel || 'Buồng lái tài xế & Cửa kính trước');
      setDoorLabel(sc.doorLabel || 'Cửa lên xuống');
    });
    return () => unsub();
  }, []);

  const showToast = (msg: string, isError = false) => {
    if (isError) {
      setErrorMessage(msg);
      setTimeout(() => setErrorMessage(null), 3500);
    } else {
      setSuccessMessage(msg);
      setTimeout(() => setSuccessMessage(null), 3500);
    }
  };

  // Lưu thông tin tiêu đề sơ đồ
  const handleSaveGeneralInfo = (e: React.FormEvent) => {
    e.preventDefault();
    seatService.updateGeneralInfo({
      title: title.trim() || 'Sơ Đồ Ghế Xe VIP 16 Chỗ',
      subtitle: subtitle.trim(),
      driverCabinLabel: driverCabinLabel.trim() || 'Buồng lái tài xế & Cửa kính trước',
      doorLabel: doorLabel.trim() || 'Cửa lên xuống',
    });
    setIsEditingGeneral(false);
    showToast('Đã lưu tiêu đề sơ đồ ghế thành công!');
  };

  // Mở modal thêm ghế
  const handleOpenAdd = () => {
    const nextNum = seatConfig.seats.length + 1;
    const formattedNum = nextNum < 10 ? `0${nextNum}` : `${nextNum}`;
    setNewSeatId(`VIP-${formattedNum}`);
    setNewSeatName(`Ghế ${formattedNum}`);
    setNewSeatRow(nextNum <= 4 ? 'Hàng 1' : nextNum <= 8 ? 'Hàng 2' : nextNum <= 12 ? 'Hàng 3' : 'Hàng 4');
    setIsAddModalOpen(true);
  };

  // Xác nhận thêm ghế
  const handleConfirmAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSeatId.trim()) {
      showToast('Vui lòng nhập mã ghế (ví dụ: VIP-17)', true);
      return;
    }
    const success = seatService.addSeat({
      id: newSeatId.trim().toUpperCase(),
      name: newSeatName.trim() || `Ghế ${newSeatId.trim().toUpperCase()}`,
      label: newSeatId.trim().toUpperCase(),
      row: newSeatRow.trim() || 'Khoang giữa',
      isMaintenance: false,
    });

    if (success) {
      setIsAddModalOpen(false);
      showToast(`Đã thêm ghế ${newSeatId.toUpperCase()} thành công!`);
    } else {
      showToast(`Mã ghế "${newSeatId.toUpperCase()}" đã tồn tại trên sơ đồ. Vui lòng chọn mã khác!`, true);
    }
  };

  // Mở modal sửa ghế
  const handleOpenEdit = (seat: VehicleSeat) => {
    setEditingSeat(seat);
    setEditSeatId(seat.id);
    setEditSeatName(seat.name);
    setEditSeatRow(seat.row || 'Khoang giữa');
    setEditSeatMaintenance(Boolean(seat.isMaintenance));
  };

  // Xác nhận sửa ghế
  const handleConfirmEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSeat) return;
    if (!editSeatId.trim()) {
      showToast('Mã ghế không được để trống!', true);
      return;
    }

    const success = seatService.updateSeat(editingSeat.id, {
      id: editSeatId.trim().toUpperCase(),
      name: editSeatName.trim() || `Ghế ${editSeatId.trim().toUpperCase()}`,
      label: editSeatId.trim().toUpperCase(),
      row: editSeatRow.trim() || 'Khoang giữa',
      isMaintenance: editSeatMaintenance,
    });

    if (success) {
      setEditingSeat(null);
      showToast(`Đã cập nhật thông tin ghế ${editSeatId.toUpperCase()} thành công!`);
    } else {
      showToast(`Mã ghế "${editSeatId.toUpperCase()}" bị trùng với ghế khác trên xe!`, true);
    }
  };

  // Xóa ghế
  const handleDeleteSeat = (seat: VehicleSeat) => {
    if (seatConfig.seats.length <= 1) {
      showToast('Không thể xóa toàn bộ ghế. Xe phải có ít nhất 1 ghế!', true);
      return;
    }
    if (window.confirm(`Bạn có chắc chắn muốn xóa ghế ${seat.id} (${seat.name}) khỏi sơ đồ xe không?`)) {
      seatService.deleteSeat(seat.id);
      showToast(`Đã xóa ghế ${seat.id} khỏi sơ đồ xe.`);
    }
  };

  // Bật/tắt bảo trì
  const handleToggleMaintenance = (seat: VehicleSeat) => {
    seatService.toggleMaintenance(seat.id);
    showToast(
      seat.isMaintenance
        ? `Đã mở khóa ghế ${seat.id}, khách có thể đặt bình thường.`
        : `Đã khóa bảo trì ghế ${seat.id}, khách không thể chọn ghế này trên web.`
    );
  };

  // Khôi phục mặc định 16 ghế
  const handleResetDefault = () => {
    if (
      window.confirm(
        'Bạn có chắc chắn muốn khôi phục SƠ ĐỒ XE VỀ MẶC ĐỊNH 16 GHẾ (VIP-01 đến VIP-16) không?'
      )
    ) {
      seatService.resetToDefault();
      showToast('Đã khôi phục sơ đồ xe về chuẩn 16 ghế mặc định thành công!');
    }
  };

  const totalSeats = seatConfig.seats.length;
  const maintenanceCount = seatConfig.seats.filter((s) => s.isMaintenance).length;
  const activeCount = totalSeats - maintenanceCount;

  return (
    <div className="space-y-6">
      {/* Thanh Tiêu Đề & Hành Động Chính */}
      <div className="p-5 rounded-2xl bg-[#111726] border border-white/[0.08] flex flex-wrap items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 via-amber-500 to-orange-500 text-slate-950 flex items-center justify-center font-black shadow-lg shadow-amber-500/20 shrink-0">
            <Armchair className="w-6 h-6 stroke-[2.5]" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
              <span>Quản Lý Sơ Đồ Ghế Xe (Mặc Định 16 Chỗ)</span>
              <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 font-black">
                {totalSeats} Ghế
              </span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Tùy chỉnh số lượng ghế, vị trí, tên gọi, khóa bảo trì hoặc xóa/thêm ghế theo từng đời xe
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Nút Khôi Phục Mặc Định 16 Ghế */}
          <button
            type="button"
            onClick={handleResetDefault}
            className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 border border-slate-700 text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
            title="Khôi phục về cấu hình 16 ghế tiêu chuẩn ban đầu"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Mặc Định 16 Ghế</span>
          </button>

          {/* Nút Thêm Ghế Mới */}
          <button
            type="button"
            onClick={handleOpenAdd}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-black text-xs sm:text-sm flex items-center gap-1.5 transition-all shadow-lg shadow-amber-500/25 cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Thêm Ghế Mới</span>
          </button>
        </div>
      </div>

      {/* Thông báo thao tác */}
      {(successMessage || errorMessage) && (
        <div
          className={`p-4 rounded-xl text-xs sm:text-sm flex items-center gap-2.5 border shadow-lg ${
            successMessage
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
              : 'bg-red-500/10 border-red-500/30 text-red-400'
          }`}
        >
          {successMessage ? <CheckCircle2 className="w-5 h-5 shrink-0" /> : <AlertCircle className="w-5 h-5 shrink-0" />}
          <span className="font-semibold">{successMessage || errorMessage}</span>
        </div>
      )}

      {/* Thẻ Thống Kê Nhanh */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-[#111726] border border-white/[0.08]">
          <div className="text-xs text-slate-400 font-medium">Tổng Ghế Trên Sơ Đồ</div>
          <div className="text-2xl font-black text-white mt-1 flex items-baseline gap-1.5">
            <span>{totalSeats}</span>
            <span className="text-xs font-normal text-slate-500">ghế ngồi</span>
          </div>
          <div className="text-[11px] text-amber-400/80 mt-1">Mặc định tiêu chuẩn là 16 ghế VIP</div>
        </div>

        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
          <div className="text-xs text-emerald-300 font-medium">Đang Sẵn Sàng Nhận Khách</div>
          <div className="text-2xl font-black text-emerald-400 mt-1 flex items-baseline gap-1.5">
            <span>{activeCount}</span>
            <span className="text-xs font-normal text-emerald-300/70">ghế mở bán</span>
          </div>
          <div className="text-[11px] text-emerald-300/70 mt-1">Khách hàng được phép bấm chọn trên web</div>
        </div>

        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20">
          <div className="text-xs text-rose-300 font-medium">Đang Khóa / Bảo Trì</div>
          <div className="text-2xl font-black text-rose-400 mt-1 flex items-baseline gap-1.5">
            <span>{maintenanceCount}</span>
            <span className="text-xs font-normal text-rose-300/70">ghế tạm khóa</span>
          </div>
          <div className="text-[11px] text-rose-300/70 mt-1">Ghế sẽ ẩn hoặc không cho bấm chọn</div>
        </div>
      </div>

      {/* Khung Xem Trước Sơ Đồ Ghế Thời Gian Thực (Live Interactive Preview) */}
      <div className="p-5 rounded-2xl bg-[#111726] border border-amber-500/20 shadow-xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-3">
          <div className="flex items-center gap-2 text-white font-black text-sm sm:text-base">
            <Eye className="w-4 h-4 text-amber-400" />
            <span>Mô Phỏng Trực Quan Sơ Đồ Ghế (Giao Diện Khách Thấy Trên Web)</span>
          </div>
          <span className="text-[11px] text-amber-400 bg-amber-400/10 px-2.5 py-0.5 rounded-full border border-amber-400/20 font-bold">
            Xem trước thời gian thực
          </span>
        </div>

        {/* Khung Mô Phỏng Xe */}
        <div className="p-5 rounded-2xl bg-[#090d16] border border-white/[0.08] max-w-2xl mx-auto space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-white/[0.06]">
            <div className="text-xs font-extrabold text-white flex items-center gap-1.5">
              <Armchair className="w-4 h-4 text-amber-400" /> {seatConfig.title}
              {seatConfig.subtitle && <span className="text-slate-400 font-normal">({seatConfig.subtitle})</span>}
            </div>
            <div className="text-[11px] text-slate-400 font-medium">
              Lưới {seatConfig.columns} cột • {totalSeats} ghế
            </div>
          </div>

          {/* Buồng lái tài xế */}
          <div className="flex items-center justify-between px-4 py-2 rounded-xl bg-white/[0.03] border border-white/[0.05] text-[11px] text-slate-400">
            <span className="flex items-center gap-1.5 font-medium">
              <Bus className="w-3.5 h-3.5 text-slate-500" /> {seatConfig.driverCabinLabel}
            </span>
            <span className="text-[10px] text-emerald-400 font-semibold px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20">
              {seatConfig.doorLabel}
            </span>
          </div>

          {/* Lưới ghế */}
          <div className="grid grid-cols-4 gap-2.5 pt-1">
            {seatConfig.seats.map((seat) => (
              <div
                key={seat.id}
                className={`relative p-3 rounded-2xl text-center border transition-all duration-200 flex flex-col items-center justify-center ${
                  seat.isMaintenance
                    ? 'bg-red-500/10 border-red-500/30 text-red-300 opacity-70'
                    : 'bg-[#101726] border-white/[0.09] text-slate-200 hover:border-amber-400/50 hover:bg-[#151f33]'
                }`}
              >
                <Armchair
                  className={`w-5 h-5 mb-1 ${
                    seat.isMaintenance ? 'text-red-400' : 'text-amber-400'
                  }`}
                />
                <div className="font-extrabold text-xs tracking-tight text-white">{seat.id}</div>
                <div className="text-[10px] text-slate-400 truncate max-w-full px-1 mt-0.5">
                  {seat.name}
                </div>
                <div className="mt-1">
                  {seat.isMaintenance ? (
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-red-500/20 text-red-400 font-bold">
                      Khóa bảo trì
                    </span>
                  ) : (
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-bold">
                      Mở bán
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Chú thích màu sắc */}
          <div className="flex items-center justify-center gap-6 pt-3 text-[11px] text-slate-400 border-t border-white/[0.06]">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-md bg-[#101726] border border-white/[0.2]" />
              <span>Ghế còn trống</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-md bg-amber-400" />
              <span className="text-amber-300 font-medium">Khách đang chọn</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-md bg-red-500/30 border border-red-500/50" />
              <span>Khóa bảo trì</span>
            </div>
          </div>
        </div>
      </div>

      {/* Chỉnh Sửa Tiêu Đề Sơ Đồ Xe */}
      <div className="p-5 rounded-2xl bg-[#111726] border border-white/[0.08] space-y-4">
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
          <div>
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <Pencil className="w-4 h-4 text-amber-400" />
              <span>Cài Đặt Tiêu Đề & Nhãn Sơ Đồ Xe</span>
            </h4>
            <p className="text-xs text-slate-400">Tùy biến chữ hiển thị phía trên sơ đồ ghế</p>
          </div>
          <button
            type="button"
            onClick={() => setIsEditingGeneral(!isEditingGeneral)}
            className="px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.1] text-xs font-semibold text-white transition-colors cursor-pointer"
          >
            {isEditingGeneral ? 'Thu gọn' : 'Chỉnh sửa'}
          </button>
        </div>

        {isEditingGeneral && (
          <form onSubmit={handleSaveGeneralInfo} className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-slate-400 font-semibold mb-1">Tiêu đề sơ đồ xe:</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="VD: Sơ Đồ Ghế Xe VIP 16 Chỗ Limousine"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.1] text-white focus:outline-none focus:border-amber-400 font-medium"
              />
            </div>

            <div>
              <label className="block text-slate-400 font-semibold mb-1">Phụ đề (Biển số xe / Ghi chú):</label>
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="VD: Biển số 81H-037.61"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.1] text-white focus:outline-none focus:border-amber-400 font-medium"
              />
            </div>

            <div>
              <label className="block text-slate-400 font-semibold mb-1">Nhãn buồng lái:</label>
              <input
                type="text"
                value={driverCabinLabel}
                onChange={(e) => setDriverCabinLabel(e.target.value)}
                placeholder="VD: Buồng lái tài xế & Cửa kính trước"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.1] text-white focus:outline-none focus:border-amber-400 font-medium"
              />
            </div>

            <div>
              <label className="block text-slate-400 font-semibold mb-1">Nhãn cửa lên xuống:</label>
              <input
                type="text"
                value={doorLabel}
                onChange={(e) => setDoorLabel(e.target.value)}
                placeholder="VD: Cửa lên xuống"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.1] text-white focus:outline-none focus:border-amber-400 font-medium"
              />
            </div>

            <div className="md:col-span-2 flex justify-end">
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-md"
              >
                <Save className="w-4 h-4" />
                <span>Lưu Tiêu Đề Sơ Đồ</span>
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Bảng Quản Lý Chi Tiết Từng Ghế (Thêm - Sửa - Xóa) */}
      <div className="p-5 rounded-2xl bg-[#111726] border border-white/[0.08] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-3">
          <div>
            <h4 className="text-sm sm:text-base font-black text-white flex items-center gap-2">
              <Armchair className="w-4 h-4 text-amber-400" />
              <span>Danh Sách Ghế Ngồi ({totalSeats} Ghế)</span>
            </h4>
            <p className="text-xs text-slate-400">Bấm nút Sửa để đổi tên, Khóa bảo trì, hoặc Xóa ghế</p>
          </div>

          <button
            type="button"
            onClick={handleOpenAdd}
            className="px-3.5 py-2 rounded-xl bg-amber-400/20 hover:bg-amber-400/30 text-amber-400 border border-amber-400/30 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Thêm Ghế</span>
          </button>
        </div>

        {/* Bảng Danh Sách */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-white/[0.08] text-slate-400">
                <th className="py-3 px-3 font-semibold">MÃ GHẾ</th>
                <th className="py-3 px-3 font-semibold">TÊN VỊ TRÍ</th>
                <th className="py-3 px-3 font-semibold">HÀNG GHẾ</th>
                <th className="py-3 px-3 font-semibold">TRẠNG THÁI</th>
                <th className="py-3 px-3 font-semibold text-right">THAO TÁC</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {seatConfig.seats.map((seat) => (
                <tr key={seat.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="py-3.5 px-3">
                    <span className="font-mono font-black text-amber-400 text-sm bg-amber-500/10 px-2.5 py-1 rounded-lg border border-amber-500/20">
                      {seat.id}
                    </span>
                  </td>
                  <td className="py-3.5 px-3">
                    <span className="font-bold text-white">{seat.name}</span>
                  </td>
                  <td className="py-3.5 px-3 text-slate-300">
                    <span className="px-2 py-0.5 rounded bg-white/[0.04] text-[11px]">
                      {seat.row || 'Chung'}
                    </span>
                  </td>
                  <td className="py-3.5 px-3">
                    {seat.isMaintenance ? (
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-500/20 text-rose-400 border border-rose-500/30 inline-flex items-center gap-1">
                        <Wrench className="w-3 h-3" /> Đang bảo trì
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Mở bán bình thường
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-3 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      {/* Nút Khóa / Mở Khóa Bảo Trì */}
                      <button
                        type="button"
                        onClick={() => handleToggleMaintenance(seat)}
                        className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                          seat.isMaintenance
                            ? 'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border-emerald-500/30'
                            : 'bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 border-rose-500/25'
                        }`}
                        title={seat.isMaintenance ? 'Mở lại ghế cho khách đặt' : 'Khóa bảo trì ghế'}
                      >
                        <Wrench className="w-3.5 h-3.5" />
                      </button>

                      {/* Nút Sửa */}
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(seat)}
                        className="p-1.5 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 text-sky-400 border border-sky-500/25 transition-colors cursor-pointer"
                        title="Sửa thông tin ghế"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>

                      {/* Nút Xóa */}
                      <button
                        type="button"
                        onClick={() => handleDeleteSeat(seat)}
                        className="p-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/25 text-red-400 border border-red-500/25 transition-colors cursor-pointer"
                        title="Xóa ghế khỏi xe"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Thêm Ghế Mới */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-[9999] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#111726] border border-white/[0.12] rounded-2xl shadow-2xl p-6 space-y-4 text-white">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
              <h3 className="font-black text-base flex items-center gap-2">
                <Plus className="w-4 h-4 text-amber-400" />
                <span>Thêm Ghế Mới Vào Xe</span>
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmAdd} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Mã Ghế (Không trùng lặp) *:
                </label>
                <input
                  type="text"
                  value={newSeatId}
                  onChange={(e) => setNewSeatId(e.target.value)}
                  placeholder="VD: VIP-17"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.1] text-white uppercase font-mono font-bold focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Tên Vị Trí / Mô Tả Ghế *:</label>
                <input
                  type="text"
                  value={newSeatName}
                  onChange={(e) => setNewSeatName(e.target.value)}
                  placeholder="VD: Ghế 17 (Cạnh cửa sổ)"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.1] text-white font-medium focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Hàng Ghế / Vị Trí:</label>
                <select
                  value={newSeatRow}
                  onChange={(e) => setNewSeatRow(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.1] text-white focus:outline-none focus:border-amber-400 cursor-pointer"
                >
                  <option value="Hàng 1">Hàng 1 (Khoang đầu)</option>
                  <option value="Hàng 2">Hàng 2 (Khoang giữa)</option>
                  <option value="Hàng 3">Hàng 3 (Khoang giữa)</option>
                  <option value="Hàng 4">Hàng 4 (Hàng cuối)</option>
                  <option value="Ghế phụ">Ghế phụ</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-white/[0.08] hover:bg-white/[0.15] text-slate-300 font-bold transition-colors cursor-pointer"
                >
                  Hủy Bỏ
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black flex items-center gap-1.5 transition-colors cursor-pointer shadow-lg"
                >
                  <Plus className="w-4 h-4 stroke-[3]" />
                  <span>Xác Nhận Thêm</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Sửa Ghế */}
      {editingSeat && (
        <div className="fixed inset-0 z-[9999] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#111726] border border-white/[0.12] rounded-2xl shadow-2xl p-6 space-y-4 text-white">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
              <h3 className="font-black text-base flex items-center gap-2">
                <Pencil className="w-4 h-4 text-amber-400" />
                <span>Chỉnh Sửa Ghế {editingSeat.id}</span>
              </h3>
              <button
                onClick={() => setEditingSeat(null)}
                className="p-1 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmEdit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Mã Ghế *:</label>
                <input
                  type="text"
                  value={editSeatId}
                  onChange={(e) => setEditSeatId(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.1] text-white uppercase font-mono font-bold focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Tên Vị Trí / Mô Tả Ghế *:</label>
                <input
                  type="text"
                  value={editSeatName}
                  onChange={(e) => setEditSeatName(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.1] text-white font-medium focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Hàng Ghế / Vị Trí:</label>
                <input
                  type="text"
                  value={editSeatRow}
                  onChange={(e) => setEditSeatRow(e.target.value)}
                  placeholder="VD: Hàng 1, Khoang giữa..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-white/[0.1] text-white font-medium focus:outline-none focus:border-amber-400"
                />
              </div>

              {/* Checkbox Khóa Bảo Trì */}
              <div className="p-3 rounded-xl bg-[#090d16] border border-white/[0.08] flex items-center justify-between cursor-pointer">
                <div>
                  <span className="font-bold text-white block">Khóa Bảo Trì Ghế</span>
                  <span className="text-[11px] text-slate-400 block">
                    Khi bật, khách hàng không thể chọn ghế này trên web
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={editSeatMaintenance}
                  onChange={(e) => setEditSeatMaintenance(e.target.checked)}
                  className="w-4 h-4 text-amber-500 rounded accent-amber-500 cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingSeat(null)}
                  className="px-4 py-2 rounded-xl bg-white/[0.08] hover:bg-white/[0.15] text-slate-300 font-bold transition-colors cursor-pointer"
                >
                  Hủy Bỏ
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black flex items-center gap-1.5 transition-colors cursor-pointer shadow-lg"
                >
                  <Save className="w-4 h-4" />
                  <span>Lưu Thay Đổi</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
