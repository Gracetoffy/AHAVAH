import { OCCASIONS, SITE_CONFIG } from '@/config/site';
import type { OccasionValue } from '@/types/gift';

export function formatNgn(amount: number = SITE_CONFIG.priceNgn): string {
  return `${SITE_CONFIG.currencySymbol}${amount.toLocaleString('en-NG')}`;
}

export function getOccasionOption(value: OccasionValue) {
  return OCCASIONS.find((option) => option.value === value) ?? OCCASIONS[0];
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(0)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

export function generateGiftToken(): string {
  const bytes = new Uint8Array(18);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export function formatOpenedTimestamp(iso: string | null): string {
  if (!iso) return 'not yet';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'not yet';
  return date.toLocaleString('en-NG', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function sanitizeDisplayHost(): string {
  if (typeof window !== 'undefined' && window.location.host) {
    return window.location.host;
  }
  return SITE_CONFIG.displayHost;
}
