export const SITE_CONFIG = {
  name: 'TemizYama',
  tagline: 'Reklamsız, Virüssüz, Doğrudan Türkçe Oyun Yamaları',
  description:
    'Oyuncular için %100 ücretsiz, reklamsız, kısaltma linksiz, SHA-256 ve VirusTotal doğrulamalı doğrudan indirilebilir Türkçe oyun yamaları platformu.',
  url: 'https://temizyama.pages.dev',
  locale: 'tr_TR',
  githubOwner: 'bektaskraa',
  githubRepo: 'temizyama',
  contactEmail: 'bektaskara4@gmail.com',
  defaultOgImage: '/images/patches/cities-skylines-2.jpg',
} as const;

export function getGitHubRepoUrl(): string {
  return `https://github.com/${SITE_CONFIG.githubOwner}/${SITE_CONFIG.githubRepo}`;
}

export function buildPatchIssueUrl(params: {
  gameTitle: string;
  patchVersion: string;
  gameVersion: string;
  kind?: 'sorun' | 'guncelleme';
}): string {
  const isUpdate = params.kind === 'guncelleme';
  const prefix = isUpdate ? '[Güncelleme İsteği]' : '[Sorun Bildirimi]';
  const title = `${prefix} ${params.gameTitle} (${params.patchVersion})`;
  const bodyLines = isUpdate
    ? [
        `### Oyun`,
        `${params.gameTitle}`,
        ``,
        `### Mevcut Yama Sürümü`,
        `${params.patchVersion} (Uyumlu oyun sürümü: ${params.gameVersion})`,
        ``,
        `### Yeni Oyun Sürümü / Platform`,
        `- Platform (Steam / Epic / GOG / Game Pass):`,
        `- Yeni Oyun Sürümü:`,
        `- Açıklama:`,
      ]
    : [
        `### Oyun`,
        `${params.gameTitle}`,
        ``,
        `### Yama Sürümü`,
        `${params.patchVersion} (Uyumlu oyun sürümü: ${params.gameVersion})`,
        ``,
        `### Karşılaşılan Sorun`,
        `- Platform (Steam / Epic / GOG / Game Pass):`,
        `- Hata / Açıklama:`,
        `- Yeniden Üretme Adımları:`,
      ];

  const query = new URLSearchParams({
    title,
    body: bodyLines.join('\n'),
  });
  return `${getGitHubRepoUrl()}/issues/new?${query.toString()}`;
}

export function buildNewPatchRequestUrl(params: {
  gameTitle?: string;
  platform?: string;
  notes?: string;
}): string {
  const title = params.gameTitle
    ? `[Yama İsteği] ${params.gameTitle}`
    : '[Yama İsteği] Oyun Adı';
  const body = [
    `### İstenen Oyun`,
    params.gameTitle || '(Oyun adını buraya yazın)',
    ``,
    `### Platform`,
    params.platform || 'Steam / Epic Games / GOG / Game Pass',
    ``,
    `### Ek Notlar (isteğe bağlı)`,
    params.notes || '(Oyun sürümü, Steam mağaza linki veya özel notlar)',
  ].join('\n');

  const query = new URLSearchParams({ title, body });
  return `${getGitHubRepoUrl()}/issues/new?${query.toString()}`;
}
