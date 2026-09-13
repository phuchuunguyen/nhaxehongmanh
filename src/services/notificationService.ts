/**
 * Notification Service - Gửi thông báo đặt vé tự động về Telegram và Zalo cho Chủ Nhà Xe
 */

import { BookingRecord, CompanyConfig } from '../types';

export interface TelegramSendResult {
  success: boolean;
  message?: string;
  error?: string;
}

class NotificationService {
  /**
   * Tạo văn bản thông báo đặt vé chi tiết & chuẩn chỉnh
   */
  public formatBookingTextMessage(booking: BookingRecord, config: CompanyConfig): string {
    const formattedDate = booking.departureDate;
    const formattedPrice = booking.totalPrice.toLocaleString('vi-VN');
    const seatsList = booking.selectedSeats.join(', ');
    const nowTime = new Date().toLocaleString('vi-VN', {
      timeZone: 'Asia/Ho_Chi_Minh',
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });

    return `🚌 <b>[NHÀ XE ${config.brandName.toUpperCase()} - CÓ KHÁCH ĐẶT VÉ MỚI]</b>
━━━━━━━━━━━━━━━━━━━
🔖 <b>Mã đặt chỗ:</b> <code>${booking.bookingCode}</code>
👤 <b>Hành khách:</b> <b>${booking.customerName}</b>
📞 <b>Số điện thoại:</b> <b>${booking.customerPhone}</b>
📍 <b>Tuyến:</b> ${booking.origin} ➔ ${booking.destination}
📅 <b>Ngày đi:</b> ${formattedDate}
💺 <b>Vị trí ghế VIP:</b> ${seatsList} (${booking.selectedSeats.length} vé)
💰 <b>Tổng tiền vé:</b> ${formattedPrice} đ
🏡 <b>Điểm đón tận nhà:</b> ${booking.pickupPoint || 'Theo thỏa thuận khi gọi xác nhận'}
⏰ <b>Thời gian đặt:</b> ${nowTime}
━━━━━━━━━━━━━━━━━━━
👉 <i>Bấm gọi lại cho khách ngay:</i> tel:${booking.customerPhone.replace(/[^0-9]/g, '')}`;
  }

  /**
   * Soạn thảo tin nhắn Zalo gửi trực tiếp cho chủ xe
   */
  public createZaloPrefilledMessage(booking: BookingRecord, config: CompanyConfig): string {
    return `Xin chào Nhà xe ${config.brandName}! Tôi vừa đặt vé giữ chỗ trên website:
- Mã vé: ${booking.bookingCode}
- Khách hàng: ${booking.customerName}
- SĐT: ${booking.customerPhone}
- Tuyến: ${booking.origin} -> ${booking.destination}
- Ngày khởi hành: ${booking.departureDate}
- Ghế VIP: ${booking.selectedSeats.join(', ')}
- Điểm đón: ${booking.pickupPoint || 'Đón tận nhà'}
- Tổng tiền: ${booking.totalPrice.toLocaleString('vi-VN')} đ
Nhờ nhà xe kiểm tra và xác nhận giúp tôi!`;
  }

  /**
   * Tạo URL Zalo gửi tin nhắn trực tiếp
   */
  public getZaloDirectUrl(booking: BookingRecord, config: CompanyConfig): string {
    const phone = (config.zaloPhone || config.hotline1 || '').replace(/[^0-9]/g, '');
    const message = this.createZaloPrefilledMessage(booking, config);
    return `https://zalo.me/${phone}?text=${encodeURIComponent(message)}`;
  }

  /**
   * Gửi thông báo đến Telegram của chủ xe
   */
  public async sendTelegramNotification(
    booking: BookingRecord,
    config: CompanyConfig
  ): Promise<TelegramSendResult> {
    const botToken = config.telegramBotToken?.trim();
    const chatId = config.telegramChatId?.trim();

    // Nếu chủ xe chưa bật hoặc chưa cấu hình token/chatId
    if (!config.enableTelegramNotify || !botToken || !chatId) {
      return {
        success: false,
        message: 'Telegram notification chưa được bật hoặc chưa cấu hình Bot Token / Chat ID.',
      };
    }

    try {
      const text = this.formatBookingTextMessage(booking, config);
      const url = `https://api.telegram.org/bot${botToken}/sendMessage`;

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          chat_id: chatId,
          text: text,
          parse_mode: 'HTML',
          disable_web_page_preview: true,
        }),
      });

      const data = await response.json();

      if (data.ok) {
        return {
          success: true,
          message: 'Đã gửi thông báo vé xe thành công về Telegram chủ xe!',
        };
      } else {
        console.warn('Lỗi từ Telegram API:', data);
        return {
          success: false,
          error: data.description || 'Không thể gửi tin nhắn Telegram.',
        };
      }
    } catch (err: any) {
      console.error('Lỗi khi kết nối Telegram:', err);
      return {
        success: false,
        error: err?.message || 'Lỗi mạng khi kết nối Telegram.',
      };
    }
  }

  /**
   * Kiểm tra và gửi thử nghiệm tin nhắn Telegram
   */
  public async sendTestTelegram(botToken: string, chatId: string, config: CompanyConfig): Promise<TelegramSendResult> {
    if (!botToken.trim() || !chatId.trim()) {
      return {
        success: false,
        error: 'Vui lòng nhập đầy đủ Bot Token và Chat ID trước khi gửi thử.',
      };
    }

    const testText = `🔔 <b>[TEST THÔNG BÁO NHÀ XE ${config.brandName.toUpperCase()}]</b>
━━━━━━━━━━━━━━━━━━━
✅ Kết nối Telegram Bot thành công!
📱 Từ nay, mỗi khi có hành khách đặt vé trên website Nhà Xe Hồng Mạnh, thông tin vé sẽ lập tức rung chuông và gửi về máy của bạn tại đây.
⏰ Thời gian kiểm tra: ${new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}`;

    try {
      const url = `https://api.telegram.org/bot${botToken.trim()}/sendMessage`;
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          chat_id: chatId.trim(),
          text: testText,
          parse_mode: 'HTML',
        }),
      });

      const data = await response.json();

      if (data.ok) {
        return {
          success: true,
          message: 'Tin nhắn thử nghiệm đã được gửi thành công đến Telegram của bạn!',
        };
      } else {
        return {
          success: false,
          error: data.description || 'Telegram trả về lỗi. Vui lòng kiểm tra lại Bot Token hoặc Chat ID.',
        };
      }
    } catch (err: any) {
      return {
        success: false,
        error: err?.message || 'Không thể kết nối đến máy chủ Telegram.',
      };
    }
  }
}

export const notificationService = new NotificationService();
