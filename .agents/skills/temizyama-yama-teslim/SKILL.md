---
name: temizyama-yama-teslim
description: >-
  Use this skill when finishing a Turkish game patch in any workspace or
  conversation and preparing a standardized handoff package (temizyama-handoff.json
  + clean player-ready folder) for publishing on TemizYama. Also provides the
  exact copyable handoff prompt to ask another AI model that created a patch.
---

# TemizYama — Yama Geliştiriciden Siteye Standart Devir-Teslim (Handoff)

Başka bir sohbette veya projede bir Türkçe oyun yaması geliştirildiğinde, o yamayı **TemizYama**'ya sıfır soru işaretiyle ve tek seferde eklemek için bu standart devir-teslim paketini kullan.

---

## 1. Başka Bir Modele / Sohbete Sorulacak Hazır Prompt

Yama geliştirdiğin başka bir sohbetteki AI ajanına aşağıdaki promptu birebir yapıştır; sana TemizYama'nın doğrudan okuyup yayınlayabileceği standart paketi hazırlayacaktır:

```text
Hazırladığın Türkçe yamayı TemizYama platformunda yayınlayacağım. Lütfen mevcut geliştirme klasörüne dokunmadan, yalnızca oyuncuların kuracağı nihai dosyalardan oluşan standart bir "TemizYama Devir-Teslim Paketi" hazırla:

1. `temizyama-export/` klasörü oluştur ve içine YALNIZCA oyuncunun kuracağı nihai yama dosyalarını koy (`.bat`, `.exe`, `.ps1`, kaynak kod `.cs`/`.js`, `chunks/`, kayıt dosyası `.sav` veya yedek dosyalar KESİNLİKLE olmasın). Bu klasörün içeriği doğrudan hedef oyun/mod klasörüne açıldığında çalışacak yapıda olsun.
2. Aynı dizine aşağıdaki JSON formatında `temizyama-handoff.json` oluştur ve her alanı gerçek verilerle doldur:

{
  "title": "Oyunun Resmi Adı",
  "slug": "oyun-adi-kebab-case",
  "steamAppId": "Steam AppID (kapak görseli için, varsa)",
  "patchVersion": "v1.0.0 veya v1.0.0-beta",
  "gameVersion": "Test edilen uyumlu oyun sürümü (örn. 1.12f9+)",
  "status": "Tamamlandı | Beta | Güncelleniyor",
  "completionPercent": 95,
  "genres": ["Simülasyon", "Strateji"],
  "platforms": ["Steam", "GOG"],
  "description": "Oyuncuya yönelik 1-2 cümlelik net açıklama (AI/El çevirisi gibi üretim yöntemi yazma; Beta ise bilinen hata uyarısı ekle).",
  "filesDir": "temizyama-export klasörünün tam yolu",
  "includedFiles": ["Yalnızca dahil edilen nihai dosya adları"],
  "installPaths": [
    { "platform": "Steam", "path": "Dosyaların doğrudan kopyalanacağı TAM hedef klasör yolu" }
  ],
  "installSteps": [
    "Adım 1 (dosya adları `backtick`, önemli menüler **kalın**)",
    "Adım 2 (oyun içi dil/mod aktifleştirme gerekiyorsa tam menü yolu)"
  ],
  "knownIssues": [
    "Varsa bilinen hatalar / eksik kalan yerler (Beta ise mutlaka yaz)"
  ],
  "changelogNotes": [
    "Bu sürümde yapılanların maddeli özeti"
  ]
}

3. Sonunda bana `temizyama-handoff.json` dosyasının tam yolunu ve bilinen hata/eksik listesini özetle.
```

---

## 2. Teslim Alan Ajanın (TemizYama Tarafı) Yayınlama Akışı

Kullanıcı sana bir `temizyama-handoff.json` yolu (veya o şemadaki çıktıyı) verdiğinde şu sırayı birebir uygula:

1. **Güvenlik Denetimi:** `filesDir` içindeki tüm dosyaları listele. İçinde `.exe`, `.bat`, `.cmd`, `.ps1`, `.msi`, `.vbs` veya gereksiz geliştirme dosyaları varsa **reddet / hariç tut**.
2. **Temiz `.zip` Paketleme & SHA-256:**
   - Yalnızca `filesDir` içindeki temiz dosyaları kök dizinde olacak şekilde `<OyunAdi>-TR-<patchVersion>.zip` olarak paketle (Git reposu dışında geçici `releases/` klasörüne).
   - Gerçek `fileSizeMb` ve 64 karakter hex `sha256` özetini hesapla.
3. **Gerçek 16:9 Kapak Görseli:**
   - `steamAppId` varsa Steam CDN'den (`capsule_616x353.jpg`, yoksa `header.jpg`) `public/images/patches/<slug>.jpg` olarak indir ve görseli kontrol et.
4. **Canlı VirusTotal Taraması:**
   - Paketlenen `.zip` dosyasını VirusTotal'a yükleyip (`browser` subagent veya kullanıcı onayı ile) `https://www.virustotal.com/gui/file/<sha256>` raporunun aktif (`0/xx` temiz) olduğunu doğrula.
5. **JSON Oluşturma & Doğrulama:**
   - `content/patches/<slug>.json` dosyasını `src/schemas/patch.ts` standardına göre oluştur (`knownIssues` varsa `description`, `installSteps` son maddesi ve `changelog` içine şeffaf biçimde işle).
   - `npm.cmd run validate-patches`, `npm.cmd test`, `npm.cmd run build` çalıştır (`0 errors, 0 warnings`).
6. **GitHub Release & Otomatik Deploy:**
   - `gh release create <slug>-<patchVersion> "<zip-yolu>"` ile temiz `.zip` dosyasını GitHub Releases'e yükle.
   - Canlı `downloadUrl` için HTTP 200 kontrolü yap.
   - `content/patches/<slug>.json` ve `public/images/patches/<slug>.jpg` dosyalarını commit + push yap; Cloudflare Pages otomatik derleyip canlıya alır.
