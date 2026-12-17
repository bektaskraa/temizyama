import type { Patch } from '../schemas/patch';
import { getPlatformLabel } from './format';

function stripMarkdownFormatting(text: string): string {
  return text.replace(/`([^`]+)`/g, '$1').replace(/\*\*([^*]+)\*\*/g, '$1');
}

/**
 * Herhangi bir AI kodlama/terminal ajanının (Antigravity, Claude Code, Codex, Cursor vb.)
 * yamayı SHA-256 doğrulamalı ve yedekli şekilde güvenle kurabilmesi için
 * standartlaştırılmış kurulum promptunu üretir.
 */
export function buildAgentInstallPrompt(patch: Patch): string {
  const pathLines =
    patch.installPaths && patch.installPaths.length > 0
      ? patch.installPaths.map(
          (item) => `  - ${getPlatformLabel(item.platform)}: ${item.path}`
        )
      : ['  - (Oyunun kurulu olduğu dizini kullanıcıdan veya Steam kütüphanesinden tespit et)'];

  const stepLines = patch.installSteps.map(
    (step) => `   - ${stripMarkdownFormatting(step)}`
  );

  return [
    `Bilgisayarımdaki ${patch.title} oyunu için TemizYama Türkçe yamasını (${patch.patchVersion}) indirip güvenli şekilde kur.`,
    ``,
    `## Yama Bilgileri`,
    `- Oyun: ${patch.title} (Uyumlu sürüm: ${patch.gameVersion})`,
    `- Doğrudan İndirme URL: ${patch.downloadUrl}`,
    `- Beklenen SHA-256: ${patch.sha256}`,
    `- Hedef Klasör Yolları:`,
    ...pathLines,
    ``,
    `## Kurulum Kuralları (Sırayla Uygula)`,
    `1. Önce oyunun kapalı olduğunu kontrol et ve hedef klasörü tespit et (ortam değişkenlerini genişlet; Steam oyunu farklı diskteyse \`libraryfolders.vdf\` dosyasını kontrol et). Hedef üst dizini kesin olarak doğrulayamazsan tahminde bulunma, bana sor. Üst oyun/veri klasörü varsa eksik alt klasörü oluşturabilirsin.`,
    `2. Arşivi geçici klasöre (%TEMP%) indir ve SHA-256 özetini hesapla (\`Get-FileHash -Algorithm SHA256\`). Özet yukarıdaki SHA-256 ile birebir eşleşmiyorsa dosyayı sil ve kurulumu iptal et.`,
    `3. Çıkarmadan önce arşiv içeriğini listele; içinde \`.exe\`, \`.bat\`, \`.cmd\`, \`.ps1\`, \`.msi\`, \`.vbs\` veya \`..\` (path traversal) varsa işlemi durdur ve beni uyar.`,
    `4. Hedef klasörde üzerine yazılacak dosya varsa aynı dizinde \`_temizyama_backup\` klasörüne yedekle. Ardından \`.zip\` içeriğini doğrudan hedef klasöre çıkar.`,
    `5. Oyuna özel kurulum notlarına uy:`,
    ...stepLines,
    `6. Bitince: SHA-256 doğrulama durumunu, kurulan tam klasör yolunu, yedek alındıysa yedek yolunu ve oyun içi yapmam gereken ek bir ayar varsa kısaca raporla.`,
  ].join('\n');
}
