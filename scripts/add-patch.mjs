#!/usr/bin/env node
import { access, mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { createInterface } from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { buildPatchTemplate, computeFileMeta, slugifyTurkish } from './lib/hash-file.mjs';

const VALID_PLATFORMS = ['Steam', 'Epic', 'GOG', 'GamePass'];
const VALID_TYPES = ['El Çevirisi', 'AI + Düzenleme'];
const VALID_STATUSES = ['Tamamlandı', 'Beta', 'Güncelleniyor'];

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === '--zip' && argv[i + 1]) {
      args.zip = argv[++i];
    } else if (token === '--title' && argv[i + 1]) {
      args.title = argv[++i];
    } else if (token === '--slug' && argv[i + 1]) {
      args.slug = argv[++i];
    } else if (token === '--patch-version' && argv[i + 1]) {
      args.patchVersion = argv[++i];
    } else if (token === '--game-version' && argv[i + 1]) {
      args.gameVersion = argv[++i];
    } else if (token === '--overwrite') {
      args.overwrite = true;
    } else if (token === '--help' || token === '-h') {
      args.help = true;
    }
  }
  return args;
}

function printHelp() {
  console.log(`
TemizYama — Yeni Yama JSON Üretici CLI

Kullanım:
  npm run new-patch
  npm run new-patch -- --zip ./Cities-Skylines-II-TR.zip

Seçenekler:
  --zip <dosya.zip>        Yama arşivinin yolu (boyut ve SHA-256 otomatik hesaplanır)
  --title "<Oyun Adı>"     Oyun adını önceden belirler
  --slug "<slug>"          URL slug'ını önceden belirler
  --patch-version "v1.0.0" Yama sürümünü önceden belirler
  --game-version "1.0.0"   Uyumlu oyun sürümünü önceden belirler
  --overwrite              Aynı slug zaten varsa üzerine yazar
  -h, --help               Bu yardım metnini gösterir
`);
}

async function ask(rl, question, defaultValue = '') {
  const suffix = defaultValue ? ` [${defaultValue}]` : '';
  const answer = (await rl.question(`${question}${suffix}: `)).trim();
  return answer || defaultValue;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    printHelp();
    return;
  }

  const rl = createInterface({ input, output });
  try {
    console.log('\n🛡️  TemizYama — Yeni Türkçe Yama Oluşturucu\n');

    const zipInput = args.zip || (await ask(rl, 'Yama .zip dosya yolu (boş bırakılırsa placeholder kullanılır)'));
    let fileMeta = null;

    if (zipInput) {
      const resolvedZip = resolve(process.cwd(), zipInput);
      fileMeta = await computeFileMeta(resolvedZip);
      console.log(`   ✓ Dosya bulundu: ${fileMeta.fileName}`);
      console.log(`   ✓ Boyut: ${fileMeta.fileSizeMb} MB (${fileMeta.sizeBytes} bayt)`);
      console.log(`   ✓ SHA-256: ${fileMeta.sha256}\n`);
    }

    const title = args.title || (await ask(rl, 'Oyun Adı', 'Örnek Oyun'));
    const suggestedSlug = args.slug || slugifyTurkish(title) || 'ornek-oyun';
    const slug = await ask(rl, 'Slug (URL parçası)', suggestedSlug);

    const genresRaw = await ask(rl, 'Türler (virgülle ayırın)', 'Strateji, Simülasyon');
    const genres = genresRaw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const platformsRaw = await ask(
      rl,
      `Platformlar (${VALID_PLATFORMS.join(', ')})`,
      'Steam'
    );
    const platforms = platformsRaw
      .split(',')
      .map((s) => s.trim())
      .filter((p) => VALID_PLATFORMS.includes(p));

    const patchVersion = args.patchVersion || (await ask(rl, 'Yama Sürümü', 'v1.0.0'));
    const gameVersion = args.gameVersion || (await ask(rl, 'Uyumlu Oyun Sürümü', '1.0.0'));

    const translationTypeInput = await ask(
      rl,
      `Çeviri Türü (${VALID_TYPES.join(' | ')})`,
      'El Çevirisi'
    );
    const translationType = VALID_TYPES.includes(translationTypeInput)
      ? translationTypeInput
      : 'El Çevirisi';

    const statusInput = await ask(
      rl,
      `Durum (${VALID_STATUSES.join(' | ')})`,
      'Tamamlandı'
    );
    const status = VALID_STATUSES.includes(statusInput) ? statusInput : 'Tamamlandı';

    const completionRaw = await ask(rl, 'Tamamlanma Yüzdesi (0-100)', '100');
    const completionPercent = Math.min(100, Math.max(0, Number.parseInt(completionRaw, 10) || 100));

    const translatorName = await ask(rl, 'Çevirmen / Ekip Adı', 'TemizYama Topluluğu');
    const description = await ask(
      rl,
      'Kısa Açıklama',
      `${title} için reklamsız, SHA-256 doğrulamalı doğrudan indirilebilir Türkçe yama.`
    );

    const patchJson = buildPatchTemplate({
      slug,
      title,
      description,
      genres,
      platforms: platforms.length > 0 ? platforms : ['Steam'],
      patchVersion,
      gameVersion,
      translationType,
      status,
      completionPercent,
      translatorName,
      fileName: fileMeta?.fileName,
      fileSizeMb: fileMeta?.fileSizeMb,
      sha256: fileMeta?.sha256,
    });

    const targetPath = resolve(process.cwd(), 'content', 'patches', `${slug}.json`);
    if (!args.overwrite) {
      let exists = false;
      try {
        await access(targetPath);
        exists = true;
      } catch {
        exists = false;
      }
      if (exists) {
        console.error(`\n✖ Hata: ${targetPath} zaten mevcut. Üzerine yazmak için --overwrite kullanın.`);
        process.exitCode = 1;
        return;
      }
    }

    await mkdir(dirname(targetPath), { recursive: true });
    await writeFile(targetPath, `${JSON.stringify(patchJson, null, 2)}\n`, 'utf8');

    console.log(`\n✅ Yeni yama dosyası oluşturuldu: content/patches/${slug}.json`);
    console.log('   Sonraki adımlar:');
    console.log(`   1. Kapak görselini public/images/patches/${slug}.jpg olarak ekleyin.`);
    console.log('   2. Yama .zip dosyasını GitHub Releases\'e yükleyip downloadUrl & virusTotalUrl alanlarını kontrol edin.');
    console.log('   3. "npm run validate-patches" ve "npm run build" ile doğrulayın.\n');
  } finally {
    rl.close();
  }
}

main().catch((err) => {
  console.error('\n✖ CLI hatası:', err.message);
  process.exitCode = 1;
});
