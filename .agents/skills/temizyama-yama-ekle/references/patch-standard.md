# TemizYama — Yama Paketleme ve JSON Standardı

Bu doküman, `src/schemas/patch.ts` ile tam uyumlu teknik alan kurallarını ve başka bir kullanıcının Antigravity ajanının yamayı **tek komutla güvenle kurabilmesi** için gereken paketleme sözleşmesini tanımlar.

---

## 1. `.zip` Arşivi Paketleme Sözleşmesi (AI-Installable Standard)

Bir oyuncu kendi Antigravity'sine *"TemizYama'dan X oyununun Türkçe yamasını kur"* dediğinde, ajanın tahminde bulunmadan dosyaları doğru yere çıkarabilmesi için:

1. **Doğrudan Hedef Kök Kuralı:**
   - `.zip` dosyasının içeriği, JSON'daki `installPaths[].path` klasörüne **doğrudan extract edildiğinde** oyun tarafından tanınmalıdır.
   - **Doğru:**
     - `installPaths[0].path`: `...\Cities Skylines II\Cities2_Data\StreamingAssets\Data~`
     - `.zip` içeriği: `tr-TR.loc`
   - **Yanlış:**
     - `.zip` içeriği: `CitiesSkylines2_TR_Yama_v1.4/OkuBeni.txt` + `CitiesSkylines2_TR_Yama_v1.4/KlasoreAt/tr-TR.loc`
2. **İzin Verilen Dosya Türleri:**
   - Yalnızca oyunun okuduğu yerelleştirme / dil / altyazı / font kaynakları (`.loc`, `.hpk`, `.pak`, `.json`, `.xml`, `.csv`, `.txt`, `.po`, `.mo`, `.strings`, `.assets`, `.bundle`, `.ttf`, `.otf` vb.).
   - **Yasaklı Dosya Türleri:** `.exe`, `.msi`, `.bat`, `.cmd`, `.ps1`, `.vbs`, `.scr`, `.com`, `.lnk`.
3. **Dosya Barındırma:**
   - GitHub Releases (`https://github.com/bektaskraa/temizyama/releases/download/<tag>/<dosya>.zip`) veya Cloudflare R2 doğrudan bağlantısı.
   - `.zip` dosyaları **asla** Git reposuna commit edilmez.

---

## 2. JSON Alan Şartnamesi (`content/patches/<slug>.json`)

| Alan | Tip | Zorunlu | Kurallar & Örnek |
| --- | --- | --- | --- |
| `slug` | `string` | Evet | Küçük harf ASCII kebab-case (`^[a-z0-9]+(?:-[a-z0-9]+)*$`). Dosya adı `<slug>.json` ile birebir aynı olmalıdır. |
| `title` | `string` | Evet | Oyunun resmi adı (`Cities: Skylines II`). |
| `description` | `string` | Evet | 10–500 karakter, yamanın kapsamını (arayüz, diyalog, DLC vb.) net özetler. `AI + Düzenleme` / `El Çevirisi` ibaresi içermez. |
| `coverImage` | `string` | Evet | `/images/patches/<slug>.jpg` (16:9 oranlı, yazısız). |
| `genres` | `string[]` | Evet | En az 1 tür. Önerilen standart etiketler: `Strateji`, `Simülasyon`, `RPG`, `Aksiyon`, `Indie`, `Macera`, `Hayatta Kalma`. |
| `platforms` | `Platform[]` | Evet | Yalnızca şu değerlerden seçilir: `Steam`, `Epic`, `GOG`, `GamePass`. |
| `patchVersion` | `string` | Evet | Semantik sürüm (`v1.0.0`, `v1.4.2`). |
| `gameVersion` | `string` | Evet | Test edilen uyumlu oyun sürümü (`1.2.3f1+`, `1.10 (Complete Collection)`). |
| `status` | `PatchStatus` | Evet | `Tamamlandı` \| `Güncelleniyor` \| `Beta`. |
| `completionPercent` | `integer` | Evet | `0`–`100` arası tam sayı (`Tamamlandı` ise `100`). |
| `fileSizeMb` | `number` | Evet | Pozitif sayı, 2 ondalık (`4.8`, `0.45`). Gerçek `.zip` boyutundan hesaplanır. |
| `downloadUrl` | `url` | Evet | Doğrudan `.zip` indirme HTTPS bağlantısı. Kısaltma linki yasaktır. |
| `sha256` | `string` | Evet | Gerçek 64 karakter hex SHA-256 (`^[a-fA-F0-9]{64}$`). |
| `virusTotalUrl` | `url` | Evet | `https://www.virustotal.com/gui/file/<sha256>`. |
| `translators` | `Translator[]` | Evet | En az 1 kayıt: `{ name, role, url? }`. Emek hakkı için çevirmen/ekip bilgisi eksiksiz yazılır. |
| `installPaths` | `InstallPath[]` | **Standart Gereği Evet** | `platforms` listesindeki her platform için `{ platform, path }` nesnesi. Yol, `.zip` içeriğinin doğrudan çıkarılacağı klasör olmalıdır. |
| `installSteps` | `string[]` | Evet | En az 1 adım; dosya adları backtick ile, önemli menü seçimleri kalın (`**...**`) yazılır. |
| `changelog` | `ChangelogEntry[]` | Evet | En yeni sürüm başta: `{ version, date: "YYYY-MM-DD", notes: string[] }`. |
| `updatedAt` | `string` | Evet | `YYYY-MM-DD` formatında son güncelleme tarihi (`changelog[0].date` ile eşleşmelidir). |

---

## 3. Platform Varsayılan Kurulum Dizin Kalıpları

- **Steam:** `C:\Program Files (x86)\Steam\steamapps\common\<OyunKlasörü>\<AltKlasör>`
- **Epic:** `C:\Program Files\Epic Games\<OyunKlasörü>\<AltKlasör>`
- **GOG:** `C:\GOG Games\<OyunKlasörü>\<AltKlasör>`
- **GamePass:** `C:\XboxGames\<OyunKlasörü>\Content\<AltKlasör>`

> Not: JSON dosyasında Windows ters eğik çizgileri `\\` şeklinde kaçırılmalıdır (`C:\\Program Files (x86)\\...`).

---

## 4. Yayın Öncesi Kontrol Listesi

- [ ] `.zip` içinde çalıştırılabilir (`.exe`/`.bat`/`.ps1`) dosya yok.
- [ ] `.zip` içeriği `installPaths` hedefine doğrudan açılabilir yapıda.
- [ ] `sha256` ve `fileSizeMb` gerçek `.zip` dosyasından hesaplandı (`PLACEHOLDER` yok).
- [ ] `virusTotalUrl` taraması yapıldı ve geçerli link girildi.
- [ ] `public/images/patches/<slug>.jpg` 16:9 kapak görseli eklendi.
- [ ] `npm.cmd run validate-patches`, `npm.cmd test` ve `npm.cmd run build` hatasız geçti.
