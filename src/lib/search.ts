import type { Patch, PatchStatus, Platform, TranslationType } from '../schemas/patch';

const TURKISH_CHAR_MAP: Record<string, string> = {
  ı: 'i',
  İ: 'i',
  I: 'i',
  ğ: 'g',
  Ğ: 'g',
  ş: 's',
  Ş: 's',
  ö: 'o',
  Ö: 'o',
  ü: 'u',
  Ü: 'u',
  ç: 'c',
  Ç: 'c',
};

/**
 * Türkçe karakterleri ve aksanları ASCII eşdeğerlerine dönüştürerek
 * büyük/küçük harf ve Türkçe karakter duyarsız arama sağlar.
 */
export function normalizeTurkish(input: string): string {
  if (!input) return '';

  let mapped = '';
  for (const ch of input) {
    mapped += TURKISH_CHAR_MAP[ch] ?? ch;
  }

  return mapped
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export interface PatchFilterOptions {
  query?: string;
  genre?: string | null;
  platform?: Platform | null;
  status?: PatchStatus | null;
  translationType?: TranslationType | null;
}

export function matchesSearchQuery(patch: Patch, query: string): boolean {
  const normalizedQuery = normalizeTurkish(query);
  if (!normalizedQuery) return true;

  const tokens = normalizedQuery.split(' ').filter(Boolean);
  const haystack = normalizeTurkish(
    [
      patch.title,
      patch.slug.replace(/-/g, ' '),
      patch.description,
      ...patch.genres,
      ...patch.platforms,
      patch.translationType ?? '',
      patch.status,
      ...patch.translators.map((t) => t.name),
    ].join(' ')
  );

  return tokens.every((token) => haystack.includes(token));
}

export function filterPatches(
  patches: readonly Patch[],
  options: PatchFilterOptions
): Patch[] {
  const { query = '', genre, platform, status, translationType } = options;

  const normalizedGenre = genre ? normalizeTurkish(genre) : null;

  return patches.filter((patch) => {
    if (query && !matchesSearchQuery(patch, query)) {
      return false;
    }

    if (
      normalizedGenre &&
      !patch.genres.some((g) => normalizeTurkish(g) === normalizedGenre)
    ) {
      return false;
    }

    if (platform && !patch.platforms.includes(platform)) {
      return false;
    }

    if (status && patch.status !== status) {
      return false;
    }

    if (translationType && patch.translationType !== translationType) {
      return false;
    }

    return true;
  });
}

export function sortPatchesByDate(patches: readonly Patch[]): Patch[] {
  return [...patches].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}
