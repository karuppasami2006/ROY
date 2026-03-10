import { Reservation } from '../types';

// ─── WhatsApp link (kept for backwards compatibility / manager manual share) ──
export const getWhatsAppLink = (phone: string, message: string) => {
  const encodedMessage = encodeURIComponent(message);
  const cleanPhone = phone.replace(/\D/g, '');
  return `https://wa.me/${cleanPhone}?text=${encodedMessage}`;
};

// ─── Generate booking confirmation message ────────────────────────────────────
export const generateReservationMessage = (reservation: Reservation, restaurantName: string) => {
  const spaceLabel = reservation.spaceType === 'Hall' ? 'Party Hall' : 'Table';
  return `Dear ${reservation.customerName}, your booking at ${restaurantName} for ${reservation.guests} guests on ${reservation.date} at ${reservation.timeSlot} has been confirmed. Booking ID: ${reservation.id}. A reminder will be sent 2-3 hours before your booked time.`;
};

// ─── Send WhatsApp automatically via backend (Twilio) ─────────────────────────
export const sendWhatsAppNotification = async (
  phone: string,
  message: string
): Promise<{ success: boolean; error?: string }> => {
  try {
    const res = await fetch('/api/send-whatsapp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ to: phone, message }),
    });
    const data = await res.json();
    return data;
  } catch (err: any) {
    console.error('[WhatsApp] Notification error:', err.message);
    return { success: false, error: err.message };
  }
};
