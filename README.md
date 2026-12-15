# 🛡️ TemizYama — Reklamsız, Virüssüz, Doğrudan Türkçe Oyun Yamaları

Oyuncular için **%100 ücretsiz**, **reklamsız**, **kısaltma linki (`tr.link` vb.)** ve **sahte "İndir" butonu içermeyen**, SHA-256 ve VirusTotal şeffaflığına sahip modern Türkçe oyun yaması platformu.

## ✨ Öne Çıkan Özellikler

- **Sıfır Maliyetli Mimari (Zero-Cost Stack):** Astro 5 Statik Çıktı (`output: 'static'`) + TypeScript + Tailwind CSS v4. Veritabanı veya sunucu bakımı yok.
- **Dosya Tabanlı İçerik Yönetimi:** Her yama `content/patches/<slug>.json` dosyasında tutulur ve derleme anında **Zod** ile doğrulanır.
- **Anlık Türkçe Karakter Duyarsız Arama:** `ı/i/İ/I`, `ğ/g`, `ş/s`, `ö/o`, `ü/u`, `ç/c` otomatik normalize edilir; Tür, Platform ve Durum filtreleriyle sıfır gecikmeli çalışır.
- **Güvenlik & Şeffaflık:** Her yama sayfasında tek tıkla kopyalanabilir `SHA-256` kodu, Windows PowerShell `Get-FileHash` komutu, VirusTotal tarama bağlantısı ve kopyalanabilir kurulum dizinleri yer alır.
- **Otomatik SHA-256 CLI Aracı:** `npm run new-patch -- --zip yama.zip` komutu dosya boyutunu ve SHA-256 özetini otomatik hesaplayıp şemaya uygun yeni JSON üretir.
- **SEO & Performans:** Dinamik `<title>`, OpenGraph, Twitter Card, JSON-LD (`WebSite` & `SoftwareApplication`), otomatik `sitemap-index.xml` ve `robots.txt`.

---

## 🚀 Yerel Geliştirme

Gereksinimler: **Node.js 20+**

```bash
# Bağımlılıkları kurun
npm install

# Geliştirme sunucusunu başlatın (http://localhost:4321)
npm run dev

# Birim testlerini çalıştırın (Türkçe arama, Zod şema, SHA-256 CLI)
npm test

# Tip kontrolü + statik üretim derlemesi (dist/)
npm run build

# Üretilen statik çıktıyı yerel olarak önizleyin
npm run preview
```

> **Windows PowerShell Notu:** Sisteminizde PowerShell script çalıştırma politikası kısıtlıysa `npm` yerine `npm.cmd` kullanabilirsiniz (ör. `npm.cmd run dev`).

---

## 📦 Yeni Türkçe Yama Nasıl Eklenir?

1. **Yama `.zip` dosyasını hazırlayın** (yalnızca dil/yerelleştirme dosyalarını içermelidir).
2. **CLI aracını çalıştırarak boyut + SHA-256 + JSON şablonunu otomatik üretin:**
   ```bash
   npm run new-patch -- --zip ./Cities-Skylines-II-TR-v1.5.0.zip
   ```
3. **Kapak görselini ekleyin:** 16:9 kapak görselini `public/images/patches/<slug>.jpg` konumuna koyun.
4. **Dosyayı ücretsiz barındırın (GitHub Releases veya Cloudflare R2):**
   - **GitHub Releases (Önerilen):** Deponuzda yeni bir Release açın, `.zip` dosyasını ekleyin ve doğrudan indirme bağlantısını (`.../releases/download/<tag>/<dosya>.zip`) JSON içindeki `downloadUrl` alanına yazın.
   - **Cloudflare R2:** Ücretsiz 10 GB katmanında public bucket açıp doğrudan dosya URL'ini `downloadUrl` alanına yapıştırın.
5. **VirusTotal taramasını yapıp doğrulayın:**
   ```bash
   npm run validate-patches
   npm run build
   git add .
   git commit -m "content: add <oyun-adi> Turkish patch"
   git push
   ```

---

## ⚙️ Site Ayarları

Marka adı, domain, GitHub kullanıcı/repo adı ve DMCA iletişim e-postası tek dosyadan yönetilir:

- [`src/config/site.ts`](src/config/site.ts)
- Domain değiştirdiğinizde [`astro.config.mjs`](astro.config.mjs) içindeki `site` alanını ve [`public/robots.txt`](public/robots.txt) içindeki `Sitemap` satırını güncelleyin.

---

## 🌐 Ücretsiz Tek Adımlı Yayınlama (Deploy) Rehberi

### Seçenek 1: Cloudflare Pages (Önerilen — Sınırsız Bant Genişliği, Ücretsiz SSL)

1. Bu projeyi GitHub'da `bektaskraa/temizyama` reposuna pushlayın:
   ```bash
   git remote add origin https://github.com/bektaskraa/temizyama.git
   git push -u origin main
   ```
2. [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Workers & Pages** → **Create** → **Pages** → **Connect to Git** yolunu izleyin.
3. `temizyama` reposunu seçin ve aşağıdaki derleme ayarlarını girin:
   - **Framework preset:** `Astro`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. **Save and Deploy** butonuna tıklayın. Bundan sonra `main` dalına her `git push` attığınızda site otomatik güncellenir!

### Seçenek 2: GitHub Pages (GitHub Actions ile %100 Ücretsiz)

1. GitHub deponuzda **Settings → Pages → Source** bölümünü **GitHub Actions** olarak seçin.
2. Repo özel alan adı kullanmıyorsa `astro.config.mjs` içine `site: 'https://bektaskraa.github.io'` ve `base: '/temizyama'` ekleyin.
3. Depo kökünde `.github/workflows/deploy.yml` dosyasını oluşturun:

```yaml
name: Deploy TemizYama to GitHub Pages

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm test
      - run: npm run build
      - uses: actions/upload-pages-artifact@v3
        with:
          path: ./dist

  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

`git push` sonrası siteniz otomatik olarak yayına alınacaktır.

---

## 🤖 Antigravity Skill'leri (Standart Yama Ekleme & Otomatik Kurulum)

Bu repo, Antigravity ajanları tarafından otomatik keşfedilen iki yerleşik workspace skill'i içerir:

- **[`temizyama-yama-ekle`](.agents/skills/temizyama-yama-ekle/SKILL.md):** Yeni yama eklerken AI-kurulabilir `.zip` yapısını, `SHA-256` hesaplamasını, 16:9 kapak görselini, `installPaths` / `installSteps` standardını ve Zod + build doğrulamasını uygular.
- **[`temizyama-yama-kur`](.agents/skills/temizyama-yama-kur/SKILL.md):** Herhangi bir oyuncu kendi Antigravity'sine *"TemizYama'dan Cities: Skylines II Türkçe yamasını kur"* dediğinde yama JSON'unu okuyup `.zip` dosyasını indirir, `SHA-256` ve arşiv güvenliğini doğrular, üzerine yazılacak dosyaları yedekler ve oyunu otomatik Türkçeleştirir.

---

## 📁 Proje Yapısı

```text
├── content/patches/        # Her yama için bir JSON dosyası (Zod doğrulamalı)
├── public/
│   ├── favicon.svg
│   ├── robots.txt
│   └── images/patches/     # 16:9 oyun kapak görselleri
├── scripts/
│   ├── add-patch.mjs       # npm run new-patch etkileşimli CLI
│   └── lib/hash-file.mjs   # SHA-256 ve dosya boyutu hesaplama yardımcıları
├── src/
│   ├── components/         # Navbar, Footer, PatchCard, SecurityBox, InstallGuide
│   ├── config/site.ts      # Merkezi site & GitHub ayarları
│   ├── layouts/            # BaseLayout (SEO, OpenGraph, JSON-LD)
│   ├── lib/                # Türkçe arama motoru & biçimlendirme yardımcıları
│   ├── pages/              # /, /yama/[slug], /yama-iste, /hakkinda
│   ├── schemas/patch.ts    # Paylaşılan Zod şeması
│   └── styles/global.css   # Koyu gaming tasarım sistemi
└── tests/                  # Vitest birim testleri
```
