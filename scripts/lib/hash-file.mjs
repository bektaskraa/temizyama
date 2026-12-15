import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { basename } from 'node:path';

const TR_SLUG_MAP = {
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
 * Türkçe oyun başlığını temiz URL slug'ına dönüştürür.
 */
export function slugifyTurkish(input) {
  let mapped = '';
  for (const ch of input) {
    mapped += TR_SLUG_MAP[ch] ?? ch;
  }

  return mapped
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Seçilen dosyanın SHA-256 özetini ve MB cinsinden boyutunu hesaplar.
 * @param {string} filePath
 */
export async function computeFileMeta(filePath) {
  const fileStats = await stat(filePath);
  if (!fileStats.isFile()) {
    throw new Error(`Geçerli bir dosya değil: ${filePath}`);
  }

  const sha256 = await new Promise((resolve, reject) => {
    const hash = createHash('sha256');
    const stream = createReadStream(filePath);
    stream.on('data', (chunk) => hash.update(chunk));
    stream.on('error', reject);
    stream.on('end', () => resolve(hash.digest('hex')));
  });

  const fileSizeMb = Math.max(0.01, Number((fileStats.size / (1024 * 1024)).toFixed(2)));

  return {
    fileName: basename(filePath),
    sizeBytes: fileStats.size,
    fileSizeMb,
    sha256,
  };
}

/**
 * Verilen girdilerden Zod PatchSchema ile %100 uyumlu yama JSON nesnesi üretir.
 */
export function buildPatchTemplate(options) {
  const today = options.updatedAt || new Date().toISOString().slice(0, 10);
  const slug = options.slug || slugifyTurkish(options.title);
  const patchVersion = options.patchVersion || 'v1.0.0';
  const fileName = options.fileName || `${slug}-tr-${patchVersion}.zip`;
  const githubOwner = options.githubOwner || 'bektaskraa';
  const githubRepo = options.githubRepo || 'temizyama';

  const sha256 =
    options.sha256 ||
    `PLACEHOLDER_SHA256_${slug.toUpperCase().replace(/-/g, '_')}`;

  const virusTotalUrl =
    options.virusTotalUrl ||
    (options.sha256
      ? `https://www.virustotal.com/gui/file/${options.sha256}`
      : `https://www.virustotal.com/gui/file/PLACEHOLDER_${slug.toUpperCase().replace(/-/g, '_')}`);

  const downloadUrl =
    options.downloadUrl ||
    `https://github.com/${githubOwner}/${githubRepo}/releases/download/${slug}-${patchVersion}/${fileName}`;

  const platforms =
    Array.isArray(options.platforms) && options.platforms.length > 0
      ? options.platforms
      : ['Steam'];

  const genres =
    Array.isArray(options.genres) && options.genres.length > 0
      ? options.genres
      : ['Strateji'];

  return {
    slug,
    title: options.title,
    description:
      options.description ||
      `${options.title} için reklamsız, doğrudan indirilebilir Türkçe yerelleştirme yaması.`,
    coverImage: options.coverImage || `/images/patches/${slug}.jpg`,
    genres,
    platforms,
    patchVersion,
    gameVersion: options.gameVersion || '1.0.0',
    translationType: options.translationType || 'El Çevirisi',
    status: options.status || 'Tamamlandı',
    completionPercent: Number.isInteger(options.completionPercent)
      ? options.completionPercent
      : 100,
    fileSizeMb: options.fileSizeMb ?? 1.0,
    downloadUrl,
    sha256,
    virusTotalUrl,
    translators: [
      {
        name: options.translatorName || 'TemizYama Topluluğu',
        role: options.translatorRole || 'Çeviri & Redaksiyon',
        url: `https://github.com/${githubOwner}/${githubRepo}`,
      },
    ],
    installPaths: platforms.map((platform) => ({
      platform,
      path:
        platform === 'Steam'
          ? `C:\\Program Files (x86)\\Steam\\steamapps\\common\\${options.title}`
          : platform === 'Epic'
            ? `C:\\Program Files\\Epic Games\\${options.title.replace(/\s+/g, '')}`
            : platform === 'GOG'
              ? `C:\\GOG Games\\${options.title}`
              : `C:\\XboxGames\\${options.title}\\Content`,
    })),
    installSteps: [
      'İndirdiğiniz `.zip` arşivini klasöre çıkarın.',
      'Arşiv içindeki dil dosyalarını platformunuza uygun oyun dizinine kopyalayın.',
      'Oyunu başlatın ve dil ayarlarından **Türkçe** seçeneğini doğrulayın.',
    ],
    changelog: [
      {
        version: patchVersion,
        date: today,
        notes: ['İlk Türkçe yama sürümü yayımlandı.'],
      },
    ],
    updatedAt: today,
  };
}
