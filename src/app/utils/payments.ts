import type { MyPayment } from '../api/payments';
import { formatDayHeading } from './dates';

export function formatPaymentDate(dateKey: string): string {
  return formatDayHeading(new Date(`${dateKey}T12:00:00`));
}

export function formatPrice(amount: number): string {
  return `${amount}₺`;
}

/** Today in Istanbul as yyyy-mm-dd, whatever the device's time zone is. */
export function istanbulToday(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(new Date());
}

export function daysBetween(fromKey: string, toKey: string): number {
  return Math.round((Date.parse(`${toKey}T00:00:00Z`) - Date.parse(`${fromKey}T00:00:00Z`)) / 86400000);
}

export type PaymentBannerCopy = {
  /** line: quiet single row. card: yellow card with actions. */
  kind: 'line' | 'card' | 'claimed';
  title: string;
  text: string;
  line: string;
};

/** Kept identical in the mobile app (lib/utils/payments.ts). */
export function paymentBannerCopy(payment: MyPayment): PaymentBannerCopy {
  const date = formatPaymentDate(payment.dueDate);
  if (payment.status === 'claimed') {
    return { kind: 'claimed', title: '', text: '', line: 'Teşekkürler, ödemeni kontrol ediyoruz.' };
  }
  if (payment.daysUntil > 0) {
    return { kind: 'line', title: '', text: '', line: `Koçluğun ${date} yenileniyor` };
  }
  const late = -payment.daysUntil;
  if (late >= 3) {
    return {
      kind: 'card',
      title: 'Ödemen henüz görünmüyor',
      text: `Yenileme günün ${date} idi. Programın aynen devam ediyor, müsait olduğunda tamamlayabilirsin.`,
      line: 'Aylık ödemen bekliyor',
    };
  }
  return {
    kind: 'card',
    title: late === 0 ? 'Bugün yenileme günün' : 'Yenileme günün geldi',
    text: 'Yeni ayın için ödemeni müsait olduğunda yapabilirsin.',
    line: 'Aylık ödemen bekliyor',
  };
}
