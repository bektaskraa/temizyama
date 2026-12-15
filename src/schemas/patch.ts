import { z } from 'zod';

export const PLATFORMS = ['Steam', 'Epic', 'GOG', 'GamePass'] as const;
export const TRANSLATION_TYPES = ['El Çevirisi', 'AI + Düzenleme'] as const;
export const PATCH_STATUSES = ['Tamamlandı', 'Beta', 'Güncelleniyor'] as const;

export const PlatformSchema = z.enum(PLATFORMS);
export const TranslationTypeSchema = z.enum(TRANSLATION_TYPES);
export const PatchStatusSchema = z.enum(PATCH_STATUSES);

export const SHA256_HEX_REGEX = /^[a-fA-F0-9]{64}$/;
export const SHA256_PLACEHOLDER_REGEX = /^PLACEHOLDER_SHA256_[A-Z0-9_]+$/;
export const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
export const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const TranslatorSchema = z.object({
  name: z.string().min(1, 'Çevirmen adı zorunludur'),
  role: z.string().min(1, 'Çevirmen rolü zorunludur'),
  url: z.string().url('Geçerli bir profil URL\'i girin').optional(),
});

export const InstallPathSchema = z.object({
  platform: PlatformSchema,
  path: z.string().min(1, 'Kurulum klasör yolu boş olamaz'),
});

export const ChangelogEntrySchema = z.object({
  version: z.string().min(1, 'Sürüm bilgisi zorunludur'),
  date: z.string().regex(ISO_DATE_REGEX, 'Tarih YYYY-AA-GG formatında olmalıdır'),
  notes: z.array(z.string().min(1)).min(1, 'En az bir sürüm notu gereklidir'),
});

export const PatchSchema = z.object({
  slug: z
    .string()
    .regex(SLUG_REGEX, 'Slug yalnızca küçük harf, rakam ve tire içerebilir'),
  title: z.string().min(1, 'Oyun adı zorunludur'),
  description: z
    .string()
    .min(10, 'Kısa açıklama en az 10 karakter olmalıdır')
    .max(500, 'Kısa açıklama 500 karakteri aşmamalıdır'),
  coverImage: z
    .string()
    .refine(
      (val) => val.startsWith('/') || val.startsWith('https://'),
      'Kapak görseli / ile başlayan yerel yol veya https:// URL olmalıdır'
    ),
  genres: z.array(z.string().min(1)).min(1, 'En az bir tür belirtilmelidir'),
  platforms: z.array(PlatformSchema).min(1, 'En az bir platform belirtilmelidir'),
  patchVersion: z.string().min(1, 'Yama sürümü zorunludur'),
  gameVersion: z.string().min(1, 'Uyumlu oyun sürümü zorunludur'),
  translationType: TranslationTypeSchema.optional(),
  status: PatchStatusSchema,
  completionPercent: z.number().int().min(0).max(100),
  fileSizeMb: z.number().positive('Dosya boyutu 0\'dan büyük olmalıdır'),
  downloadUrl: z.string().url('Geçerli bir doğrudan indirme URL\'i girin'),
  sha256: z
    .string()
    .refine(
      (val) => SHA256_HEX_REGEX.test(val) || SHA256_PLACEHOLDER_REGEX.test(val),
      'SHA-256 64 karakterlik hex veya PLACEHOLDER_SHA256_* formatında olmalıdır'
    ),
  virusTotalUrl: z.string().url('Geçerli bir VirusTotal URL\'i girin'),
  translators: z
    .array(TranslatorSchema)
    .min(1, 'En az bir çevirmen veya ekip belirtilmelidir'),
  installPaths: z.array(InstallPathSchema).optional(),
  installSteps: z
    .array(z.string().min(1))
    .min(1, 'En az bir kurulum adımı gereklidir'),
  changelog: z
    .array(ChangelogEntrySchema)
    .min(1, 'En az bir sürüm geçmişi kaydı gereklidir'),
  updatedAt: z
    .string()
    .regex(ISO_DATE_REGEX, 'Güncelleme tarihi YYYY-AA-GG formatında olmalıdır'),
});

export type Platform = z.infer<typeof PlatformSchema>;
export type TranslationType = z.infer<typeof TranslationTypeSchema>;
export type PatchStatus = z.infer<typeof PatchStatusSchema>;
export type Translator = z.infer<typeof TranslatorSchema>;
export type InstallPath = z.infer<typeof InstallPathSchema>;
export type ChangelogEntry = z.infer<typeof ChangelogEntrySchema>;
export type Patch = z.infer<typeof PatchSchema>;

export function isPlaceholderSha256(sha256: string): boolean {
  return SHA256_PLACEHOLDER_REGEX.test(sha256);
}

export function isPlaceholderUrl(url: string): boolean {
  return url.includes('PLACEHOLDER') || url.includes('example.com');
}
