---
name: temizyama-yama-ekle
description: >-
  Use this skill whenever adding, updating, or reviewing a Turkish game patch in
  the TemizYama repository (content/patches/*.json). Enforces the standardized,
  AI-installable .zip structure, Zod schema, SHA-256 verification, 16:9 cover art
  rules, and build validation so any player's Antigravity agent can install the
  patch reliably.
---

# TemizYama — Standart Türkçe Yama Ekleme Rehberi

Bu skill, TemizYama platformuna eklenen her Türkçe yamanın **tek tip, güvenli ve başka bir kullanıcının Antigravity ajanı tarafından otomatik kurulabilir** standartta olmasını garanti eder.

Detaylı alan kuralları için [patch-standard.md](./references/patch-standard.md), örnek JSON şablonu için [sample-patch.json](./examples/sample-patch.json) dosyasına bak.

---

## Temel İlkeler (İhlal Edilemez)

1. **Sadece Dil / Yerelleştirme Dosyaları:** `.zip` arşivinde `.exe`, `.dll` (resmi mod loader değilse), `.bat`, `.ps1`, `.msi`, crack veya telifli oyun dosyası bulunamaz.
2. **Sıfır Reklam ve Kısaltma Linki:** `downloadUrl` mutlaka doğrudan `.zip` dosyasına giden bir GitHub Releases veya Cloudflare R2 bağlantısı olmalıdır (`tr.link`, `ouo.io`, `ay.link` vb. kesinlikle yasaktır).
3. **AI-Kurulabilir Paketleme Standardı:** `.zip` içindeki dosyalar, `installPaths` içinde belirtilen hedef klasöre **doğrudan açıldığında** çalışacak yapıda olmalıdır (gereksiz dış sarmalayıcı klasör `OyunAdi_Yama_v1/` koyma).
4. **Sade Arayüz Kuralı:** `translationType` (`AI + Düzenleme` / `El Çevirisi`) alanı **eklenmez** ve açıklama metinlerinde bu ibarelere yer verilmez.

---

## Adım Adım Yama Ekleme Prosedürü

### 1. `.zip` Arşivini İncele ve Doğrula
Kullanıcının verdiği `.zip` dosyasının içeriğini listele ve şunları kontrol et:
- Çalıştırılabilir veya şüpheli dosya (`.exe`, `.bat`, `.cmd`, `.ps1`, `.vbs`, `.msi`) **yok**.
- Arşiv kökü doğrudan hedef oyun dizinine açılacak şekilde temiz paketlenmiş.
- Arşiv içindeki hedef dosya adlarını not al (ör. `tr-TR.loc`, `English.hpk`) — bunları `installSteps` içinde backtick ile açıkça yazacağız.

### 2. Boyut ve SHA-256 Hesapla
Asla manuel veya tahmini hash yazma. Aşağıdaki yöntemlerden birini kullan:
- Etkileşimli CLI:
  ```powershell
  npm.cmd run new-patch -- --zip "<dosya-yolu.zip>"
  ```
- Veya doğrudan `scripts/lib/hash-file.mjs` içindeki `computeFileMeta(zipPath)` / PowerShell:
  ```powershell
  Get-FileHash -Algorithm SHA256 "<dosya-yolu.zip>"
  ```
- Yayınlanacak gerçek yamalarda `PLACEHOLDER` içeren `sha256` veya `downloadUrl` bırakma. (Kullanıcı henüz GitHub Release yüklemediyse açıkça sor veya taslak olarak işaretlediğini kullanıcıya bildir.)

### 3. Kapak Görselini Hazırla
- Dosya yolu: `public/images/patches/<slug>.jpg` (veya `.webp`).
- Oran: **16:9** yatay kapak görseli.
- Üzerinde metin, logo veya filigran bulunmayan, yüksek kontrastlı koyu gaming estetiğine uyumlu görsel kullan.
- Mevcut değilse `image-generator` ile 16:9 telifsiz konsept kapak görseli üretip `public/images/patches/<slug>.jpg` konumuna kaydet.

### 4. `content/patches/<slug>.json` Dosyasını Oluştur / Güncelle
[patch-standard.md](./references/patch-standard.md) ve [sample-patch.json](./examples/sample-patch.json) kurallarına göre JSON'u yaz:
- **Dosya adı** `slug` ile birebir aynı olmalıdır (`content/patches/<slug>.json`).
- **`installPaths` zorunludur:** Desteklenen her platform (`Steam`, `Epic`, `GOG`, `GamePass`) için dosyanın kopyalanacağı **tam hedef alt klasörü** (sadece oyun kökü değil, dosyanın konacağı kesin alt klasör) yaz.
- **`installSteps` makine ve insan için net olmalıdır:**
  - Hangi dosyanın hangi klasöre kopyalanacağı (`` `dosya.ext` `` şeklinde).
  - Üzerine yazılan dosya varsa yedekleme adımı.
  - Oyun içi dil menüsünden Türkçe seçilmesi gerekiyorsa tam menü yolu (`Options > Interface > Language > Türkçe`).
- **`virusTotalUrl` (Canlı Tarama Zorunlu):** Gerçek SHA-256 linkini (`https://www.virustotal.com/gui/file/<sha256>`) eklemeden önce paketlenen `.zip` dosyasını mutlaka VirusTotal'da tarat (Antigravity `browser` subagent ile dosyayı `browser_sandbox/uploads/` altına koyup `https://www.virustotal.com/gui/home/upload` üzerinden yükleyerek `"Item not found"` olmadığını ve temiz tarama sonucunu doğrula; CAPTCHA çıkarsa kullanıcıdan onay iste).
- **`changelog` & `updatedAt`:** Güncel tarih `YYYY-AA-GG` formatında, en yeni sürüm listenin en başında.

### 5. Doğrulama (Zorunlu)
Değişiklikten sonra tüm kontrolleri çalıştır ve hatasız geçtiğini doğrula:

```powershell
npm.cmd run validate-patches
npm.cmd test
npm.cmd run build
```

Beklenen sonuç:
- `validate-patches` ve `test` %100 geçmeli.
- `astro check` → `0 errors, 0 warnings`.
- `astro build` → `/yama/<slug>/index.html` başarıyla üretilmeli.

### 6. Temiz Conventional Commit
Yeni yama için:
```powershell
git add content/patches/<slug>.json public/images/patches/<slug>.jpg
git commit -m "content: add <Oyun Adı> Turkish patch (<patchVersion>)"
```
Mevcut yama güncellemesi için:
```powershell
git commit -m "content: update <Oyun Adı> Turkish patch to <patchVersion>"
```
Kullanıcı açıkça istemedikçe `git push` yapma; komutu veya hazır olduğunu bildir.
