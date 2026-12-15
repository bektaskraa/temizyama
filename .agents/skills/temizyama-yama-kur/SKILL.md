---
name: temizyama-yama-kur
description: >-
  Use this skill when a user asks to download and install a Turkish game patch
  from TemizYama onto their PC (e.g. "TemizYama'dan Cities Skylines II Türkçe
  yamasını kur"). Fetches the standardized patch metadata, verifies SHA-256 and
  archive safety, backs up overwritten files, and installs the patch into the
  user's detected game directory.
---

# TemizYama — Güvenli Otomatik Türkçe Yama Kurulumu

Bu skill, TemizYama standardına göre paketlenmiş herhangi bir Türkçe oyun yamasını kullanıcının bilgisayarına **SHA-256 doğrulamalı ve yedekli** biçimde kurar.

---

## Kurulum Adımları

### 1. Yama Bilgisini Al
Oyunun yama verisini şu öncelik sırasıyla oku:
1. Yerel workspace TemizYama reposuysa `content/patches/<slug>.json`.
2. Değilse GitHub'dan ham JSON:
   `https://raw.githubusercontent.com/bektaskraa/temizyama/main/content/patches/<slug>.json`
   veya canlı site sayfası: `https://temizyama.pages.dev/yama/<slug>`.

**Taslak Kontrolü:** `downloadUrl` veya `sha256` içinde `PLACEHOLDER` geçiyorsa kurulumu başlatma; yamanın henüz yayınlanmamış taslak kayıt olduğunu kullanıcıya bildir ve dur.

### 2. Kullanıcının Oyun Klasörünü Tespit Et
- JSON içindeki `installPaths` listesindeki varsayılan yolları kontrol et (`Test-Path`).
- Steam oyunu başka bir diskte kuruluysa `C:\Program Files (x86)\Steam\steamapps\libraryfolders.vdf` dosyasını okuyarak diğer Steam kütüphane klasörlerini (`D:\SteamLibrary\steamapps\common\...` vb.) tara.
- Hedef klasör otomatik bulunamazsa kullanıcıdan oyunun kurulu olduğu dizini iste. Asla tahmini/yanlış bir klasöre dosya yazma.
- Bazı oyunlarda hedef alt klasör (ör. `~mods` veya `Data~`) henüz yoksa ve üst oyun klasörü kesinlikle doğrulandıysa alt klasörü oluştur.

### 3. `.zip` Dosyasını İndir ve Güvenlik Doğrulaması Yap (Zorunlu)
1. `downloadUrl` adresinden `.zip` dosyasını geçici bir dizine (`$env:TEMP\temizyama-<slug>.zip`) indir.
2. **SHA-256 Doğrulaması:**
   ```powershell
   (Get-FileHash -Algorithm SHA256 "$env:TEMP\temizyama-<slug>.zip").Hash.ToLower()
   ```
   Çıkan 64 karakterlik özet, JSON'daki `sha256` değeriyle **birebir eşleşmiyorsa** indirilen dosyayı sil, kullanıcıyı uyar ve kurulumu iptal et.
3. **Arşiv İçerik Güvenlik Denetimi:**
   Açmadan önce arşiv içindeki dosya listesini kontrol et. İçinde `.exe`, `.msi`, `.bat`, `.cmd`, `.ps1`, `.vbs` veya `..` (path traversal) içeren herhangi bir girdi varsa kurulumu iptal et ve kullanıcıyı uyar.

### 4. Üzerine Yazılacak Dosyaları Yedekle
- Arşiv içindeki dosyaların hedef klasörde zaten var olup olmadığını kontrol et.
- Mevcut dosyalar varsa, hedef klasörün hemen yanında veya içinde `_temizyama_backup_<yyyyMMdd-HHmmss>` klasörüne kopyalayarak yedekle.

### 5. Yamayı Çıkar ve Kur
- TemizYama standardına göre `.zip` içeriği doğrudan `installPaths` hedef klasörüne çıkarıldığında çalışır.
- Arşivi doğrulanmış hedef klasöre çıkar (`Expand-Archive -Force`).
- Çıkarılan dosyaların hedef klasörde bulunduğunu doğrula.

### 6. Kullanıcıya Net Özet Ver
Kurulum tamamlandığında şu bilgileri raporla:
- Kurulan oyun ve yama sürümü (`patchVersion`, uyumlu `gameVersion`)
- SHA-256 doğrulama sonucu (`Doğrulandı ✓`)
- Dosyaların kurulduğu tam klasör yolu
- Yedek alındıysa yedek klasörünün tam yolu
- `installSteps` içinde oyun içi dil seçimi gibi ek bir kullanıcı adımı varsa (ör. *Options > Interface > Language > Türkçe*) bunu özellikle belirt.
