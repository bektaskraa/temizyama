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
      return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35';
    case 'Güncelleniyor':
      return 'bg-amber-500/15 text-amber-300 border-amber-500/35';
    case 'Beta':
      return 'bg-sky-500/15 text-sky-300 border-sky-500/35';
  }
}

export function getTranslationTypeBadgeClass(type: TranslationType): string {
  switch (type) {
    case 'El Çevirisi':
      return 'bg-indigo-500/15 text-indigo-300 border-indigo-500/35';
    case 'AI + Düzenleme':
      return 'bg-cyan-500/15 text-cyan-300 border-cyan-500/35';
  }
}
