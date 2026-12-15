import { describe, expect, it } from 'vitest';
import { filterPatches, matchesSearchQuery, normalizeTurkish, sortPatchesByDate } from '../src/lib/search';
import type { Patch } from '../src/schemas/patch';

const SAMPLE_PATCHES: Patch[] = [
  {
    slug: 'cities-skylines-2',
    title: 'Cities: Skylines II',
    description: 'Şehir kurma simülasyonu için kapsamlı Türkçe yerelleştirme.',
    coverImage: '/images/patches/cities-skylines-2.jpg',
    genres: ['Simülasyon', 'Strateji'],
    platforms: ['Steam', 'GamePass'],
    patchVersion: 'v1.4.2',
    gameVersion: '1.2.3f1+',
    translationType: 'AI + Düzenleme',
    status: 'Güncelleniyor',
    completionPercent: 96,
    fileSizeMb: 4.8,
    downloadUrl: 'https://github.com/bektaskraa/temizyama/releases/download/v1/cs2.zip',
    sha256: 'a'.repeat(64),
    virusTotalUrl: 'https://www.virustotal.com/gui/file/' + 'a'.repeat(64),
    translators: [{ name: 'TemizYama Ekibi', role: 'Çeviri' }],
    installSteps: ['Dosyayı kopyalayın.'],
    changelog: [{ version: 'v1.4.2', date: '2026-12-10', notes: ['Güncellendi.'] }],
    updatedAt: '2026-12-10',
  },
  {
    slug: 'tropico-5',
    title: 'Tropico 5',
    description: 'Tropikal ada yönetimi ve strateji oyunu için el çevirisi Türkçe yama.',
    coverImage: '/images/patches/tropico-5.jpg',
    genres: ['Strateji', 'Simülasyon'],
    platforms: ['Steam', 'Epic', 'GOG'],
    patchVersion: 'v2.1.0',
    gameVersion: '1.10',
    translationType: 'El Çevirisi',
    status: 'Tamamlandı',
    completionPercent: 100,
    fileSizeMb: 3.2,
    downloadUrl: 'https://github.com/bektaskraa/temizyama/releases/download/v2/tropico5.zip',
    sha256: 'b'.repeat(64),
    virusTotalUrl: 'https://www.virustotal.com/gui/file/' + 'b'.repeat(64),
    translators: [{ name: 'Çağrı Özkan', role: 'El Çevirisi' }],
    installSteps: ['Local klasörüne yapıştırın.'],
    changelog: [{ version: 'v2.1.0', date: '2026-11-24', notes: ['DLC tamamlandı.'] }],
    updatedAt: '2026-11-24',
  },
];

describe('normalizeTurkish', () => {
  it('normalizes all Turkish diacritics and dotted/dotless I variants', () => {
    expect(normalizeTurkish('Işık ĞÜŞÖÇ ıİğüşöç')).toBe('isik gusoc iigusoc');
    expect(normalizeTurkish('Şehir Simülasyonu')).toBe('sehir simulasyonu');
    expect(normalizeTurkish('ÇEVİRİ & GÜNCELLEME')).toBe('ceviri & guncelleme');
  });

  it('trims and collapses whitespace', () => {
    expect(normalizeTurkish('   Cities   Skylines   II  ')).toBe('cities skylines ii');
    expect(normalizeTurkish('')).toBe('');
  });
});

describe('matchesSearchQuery & filterPatches', () => {
  it('matches games regardless of Turkish characters or case', () => {
    expect(matchesSearchQuery(SAMPLE_PATCHES[0], 'simulasyon')).toBe(true);
    expect(matchesSearchQuery(SAMPLE_PATCHES[0], 'SİMÜLASYON')).toBe(true);
    expect(matchesSearchQuery(SAMPLE_PATCHES[0], 'sehir kurma')).toBe(true);
    expect(matchesSearchQuery(SAMPLE_PATCHES[1], 'cagri ozkan')).toBe(true);
    expect(matchesSearchQuery(SAMPLE_PATCHES[1], 'el cevirisi')).toBe(true);
  });

  it('filters by genre, platform, status, and translationType combined', () => {
    expect(filterPatches(SAMPLE_PATCHES, { platform: 'Epic' })).toHaveLength(1);
    expect(filterPatches(SAMPLE_PATCHES, { platform: 'Epic' })[0].slug).toBe('tropico-5');

    expect(filterPatches(SAMPLE_PATCHES, { status: 'Güncelleniyor' })[0].slug).toBe(
      'cities-skylines-2'
    );

    expect(
      filterPatches(SAMPLE_PATCHES, {
        query: 'strateji',
        genre: 'simulasyon',
        platform: 'Steam',
        translationType: 'El Çevirisi',
        status: 'Tamamlandı',
      }).map((p) => p.slug)
    ).toEqual(['tropico-5']);

    expect(
      filterPatches(SAMPLE_PATCHES, {
        platform: 'GOG',
        translationType: 'AI + Düzenleme',
      })
    ).toHaveLength(0);
  });

  it('sorts patches newest first by updatedAt', () => {
    const sorted = sortPatchesByDate([SAMPLE_PATCHES[1], SAMPLE_PATCHES[0]]);
    expect(sorted.map((p) => p.slug)).toEqual(['cities-skylines-2', 'tropico-5']);
  });
});
