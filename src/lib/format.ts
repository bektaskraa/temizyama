import type { PatchStatus, Platform, TranslationType } from '../schemas/patch';

const TURKISH_MONTHS = [
  'Ocak',
  'Şubat',
  'Mart',
  'Nisan',
  'Mayıs',
  'Haziran',
  'Temmuz',
  'Ağustos',
  'Eylül',
  'Ekim',
  'Kasım',
  'Aralık',
] as const;

export function formatTurkishDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number);
  if (!year || !month || !day || month < 1 || month > 12) {
    return isoDate;
  }
  return `${day} ${TURKISH_MONTHS[month - 1]} ${year}`;
}

export function formatFileSize(mb: number): string {
  if (mb >= 1024) {
    return `${(mb / 1024).toFixed(2)} GB`;
  }
  if (mb < 1) {
    return `${Math.round(mb * 1024)} KB`;
  }
  return `${Number.isInteger(mb) ? mb : mb.toFixed(1)} MB`;
}

export function getPlatformLabel(platform: Platform): string {
  switch (platform) {
    case 'Epic':
      return 'Epic Games';
    case 'GamePass':
      return 'Game Pass';
    default:
      return platform;
  }
}

export function getStatusBadgeClass(status: PatchStatus): string {
  switch (status) {
    case 'Tamamlandı':
      return 'bg-[#111827]/90 text-emerald-400 border-[#2A3548]';
    case 'Güncelleniyor':
      return 'bg-[#111827]/90 text-amber-300 border-[#2A3548]';
    case 'Beta':
      return 'bg-[#111827]/90 text-slate-200 border-[#2A3548]';
  }
}

export function getTranslationTypeBadgeClass(type: TranslationType): string {
  switch (type) {
    case 'El Çevirisi':
      return 'bg-[#111622] text-slate-300 border-[#263145]';
    case 'AI + Düzenleme':
      return 'bg-[#111622] text-slate-300 border-[#263145]';
  }
}
