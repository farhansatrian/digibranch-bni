import { CodePrefix, CurrencyCode } from '../types/ebranch';
import { CURRENCY_RATES_IDR } from '../data/dummyData';

export function formatCurrency(amount: number, currency: CurrencyCode = 'IDR'): string {
  if (currency === 'IDR') {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: currency === 'JPY' ? 0 : 2,
    maximumFractionDigits: currency === 'JPY' ? 0 : 2,
  }).format(amount);
}

export function formatNumberInput(value: number | string): string {
  const digits = String(value).replace(/[^\d]/g, '');
  if (!digits) return '';
  return Number(digits).toLocaleString('id-ID');
}

export function parseNumberInput(value: string): number {
  const digits = value.replace(/[^\d]/g, '');
  return digits ? Number(digits) : 0;
}

export function convertToUsdEquivalent(amount: number, currency: CurrencyCode): number {
  const idr = amount * CURRENCY_RATES_IDR[currency];
  return idr / CURRENCY_RATES_IDR.USD;
}

/**
 * Partially masks account holder name in non-login Web mode (per PDF page 6 security spec)
 * Example: "Budi Santoso" -> "Bu** Sa*****"
 * Example: "PT Nusantara Energi Mandiri" -> "PT Nu******* En**** Ma*****"
 */
export function maskAccountName(fullName: string): string {
  const prefixes = new Set(['PT', 'CV', 'UD', 'YAYASAN', 'KOPERASI']);
  return fullName
    .split(' ')
    .map((word) => {
      if (!word) return '';
      if (prefixes.has(word.toUpperCase())) return word;
      if (word.length <= 2) return word[0] + '*';
      const visible = word.slice(0, 2);
      const masked = '*'.repeat(Math.min(Math.max(word.length - 2, 2), 6));
      return visible + masked;
    })
    .join(' ');
}

/**
 * Indonesian Terbilang converter
 */
const UNITS = [
  '',
  'Satu',
  'Dua',
  'Tiga',
  'Empat',
  'Lima',
  'Enam',
  'Tujuh',
  'Delapan',
  'Sembilan',
  'Sepuluh',
  'Sebelas',
];

function convertBelowThousand(n: number): string {
  if (n < 12) return UNITS[n];
  if (n < 20) return `${UNITS[n - 10]} Belas`;
  if (n < 100) {
    const tens = Math.floor(n / 10);
    const rem = n % 10;
    return `${UNITS[tens]} Puluh${rem > 0 ? ' ' + UNITS[rem] : ''}`;
  }
  if (n < 200) {
    const rem = n - 100;
    return `Seratus${rem > 0 ? ' ' + convertBelowThousand(rem) : ''}`;
  }
  const hundreds = Math.floor(n / 100);
  const rem = n % 100;
  return `${UNITS[hundreds]} Ratus${rem > 0 ? ' ' + convertBelowThousand(rem) : ''}`;
}

function terbilangNumber(n: number): string {
  if (n === 0) return 'Nol';
  if (n < 0) return `Minus ${terbilangNumber(Math.abs(n))}`;
  const integerPart = Math.floor(n);

  if (integerPart < 1000) return convertBelowThousand(integerPart);
  if (integerPart < 2000) {
    const rem = integerPart - 1000;
    return `Seribu${rem > 0 ? ' ' + terbilangNumber(rem) : ''}`;
  }
  if (integerPart < 1_000_000) {
    const thousands = Math.floor(integerPart / 1000);
    const rem = integerPart % 1000;
    return `${terbilangNumber(thousands)} Ribu${rem > 0 ? ' ' + terbilangNumber(rem) : ''}`;
  }
  if (integerPart < 1_000_000_000) {
    const millions = Math.floor(integerPart / 1_000_000);
    const rem = integerPart % 1_000_000;
    return `${terbilangNumber(millions)} Juta${rem > 0 ? ' ' + terbilangNumber(rem) : ''}`;
  }
  if (integerPart < 1_000_000_000_000) {
    const billions = Math.floor(integerPart / 1_000_000_000);
    const rem = integerPart % 1_000_000_000;
    return `${terbilangNumber(billions)} Miliar${rem > 0 ? ' ' + terbilangNumber(rem) : ''}`;
  }
  const trillions = Math.floor(integerPart / 1_000_000_000_000);
  const rem = integerPart % 1_000_000_000_000;
  return `${terbilangNumber(trillions)} Triliun${rem > 0 ? ' ' + terbilangNumber(rem) : ''}`;
}

const CURRENCY_WORD: Record<CurrencyCode, string> = {
  IDR: 'Rupiah',
  USD: 'Dolar Amerika Serikat',
  SGD: 'Dolar Singapura',
  EUR: 'Euro',
  AUD: 'Dolar Australia',
  JPY: 'Yen Jepang',
};

export function toTerbilang(amount: number, currency: CurrencyCode = 'IDR'): string {
  if (!amount || amount <= 0) return '-';
  return `${terbilangNumber(Math.round(amount))} ${CURRENCY_WORD[currency]}`;
}

export function generateReferenceCode(prefix: CodePrefix): string {
  const num = Math.floor(100000 + Math.random() * 900000);
  return `${prefix}-${num}`;
}

export function generateTraceNumber(prefix = 'ICN'): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}${hh}${mm}${ss}${rand}`;
}

export function formatRemainingTime(expiresAtIso: string, nowMs: number = Date.now()): {
  isExpired: boolean;
  label: string;
  remainingMs: number;
} {
  const diff = new Date(expiresAtIso).getTime() - nowMs;
  if (diff <= 0) {
    return { isExpired: true, label: '00:00 (Kedaluwarsa)', remainingMs: 0 };
  }
  const totalSec = Math.floor(diff / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return {
    isExpired: false,
    label: `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`,
    remainingMs: diff,
  };
}

export function formatTimestampId(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}
