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

## 0. Sıfırdan Türkçe Yama Geliştirme + Kurulum + Teslim Promptu

Yeni bir oyun için sıfırdan başka bir AI ajanına yama yaptırırken (hem bilgisayarına kursun hem de onaylayınca TemizYama'da paylaşılabilir standart paketi hazırlasın diye) aşağıdaki promptu kullan:

```text
Bilgisayarımda kurulu olan "[OYUN ADI]" oyunu için sıfırdan, yüksek kaliteli ve TemizYama platformunda paylaşılabilir standartta bir Türkçe yama geliştir ve bilgisayarıma kur.

## 1. İnceleme ve Mimari (Orijinal Dosyaları Koruma)
- Önce bilgisayarımda oyunun kurulu olduğu dizini ve varsa Belgeler/AppData mod/dil klasörlerini tespit et (Steam `libraryfolders.vdf`, Epic, GOG veya XboxGames kontrol et). Bulamazsan bana sor, tahminde bulunma.
- Oyunun dil ve font sistemini analiz et.
- Mümkünse oyunun resmi mod / ek dil klasörünü kullanarak orijinal oyun dosyalarına dokunmadan (güncelleme dostu) bir yama geliştir. Bu mümkün değilse yalnızca ilgili dil dosyasını değiştir ve orijinalini mutlaka yedekle.
- Eğer oyunun varsayılan fontu Türkçe karakterleri (ğ, Ğ, ü, Ü, ş, Ş, ı, İ, ö, Ö, ç, Ç) desteklemiyorsa Türkçe karakter desteğini de yamaya dahil et.

## 2. Çeviri ve Teknik Kalite Kuralları
- Oyundaki tüm arayüz, menü, ayar, öğretici, ipucu, eşya/yapı açıklaması ve diyalog metinlerini eksiksiz çıkar ve doğal, oyun jargonuyla uyumlu akıcı Türkçeye çevir.
- Kod içi yer tutucuları ve etiketleri (`{0}`, `%s`, `%d`, `\n`, `<color=...>`, `[icon]` vb.) ve dosya kodlamasını (UTF-8 / BOM gerekiyorsa) kesinlikle bozma; çeviri sonrası otomatik doğrulama/tag kontrolü yap.
- Yama dosyası oyun dışı çalıştırılabilir kurulum `.exe`, `.bat`, `.ps1` veya korsan/crack dosyası içermemelidir.

## 3. Bilgisayarıma Güvenli Kurulum (Test Etmem İçin)
- Üzerine yazılacak orijinal dosya varsa önce aynı dizinde `_temizyama_backup` klasörüne yedeğini al.
- Hazırladığın yamayı bilgisayarımdaki gerçek oyun/mod klasörüne kur ki oyunu açıp test edebileyim.
- Oyunda açıp Türkçe'yi seçmem gereken özel bir menü adımı varsa bana açıkça söyle.

## 4. TemizYama Paylaşım Paketi (Export & Handoff)
Geliştirme ve test dosyalarını ayrı tutarak, başka kullanıcıların da kurabileceği temiz bir paylaşım paketi hazırla:
1. Geliştirme klasöründen bağımsız bir `temizyama-export/` klasörü oluştur ve içine YALNIZCA oyuncuların kuracağı nihai yama dosyalarını koy (kaynak kod `.cs`/`.js`, `.bat`, `.exe`, `.ps1`, `chunks/`, kayıt dosyası `.sav`, geçici veya yedek dosyalar KESİNLİKLE olmasın). Bu klasörün içeriği doğrudan hedef oyun/mod klasörüne açıldığında çalışacak yapıda olsun.
2. Aynı dizine aşağıdaki formatta `temizyama-handoff.json` dosyası oluştur:

{
  "title": "Oyunun Resmi Adı",
  "slug": "oyun-adi-kebab-case",
  "steamAppId": "Steam AppID (varsa)",
  "patchVersion": "v1.0.0",
  "gameVersion": "Bilgisayarımda tespit ettiğin uyumlu oyun sürümü",
  "status": "Tamamlandı | Beta | Güncelleniyor",
  "completionPercent": 100,
  "genres": ["Tür1", "Tür2"],
  "platforms": ["Steam"],
  "description": "Oyuncuya yönelik 1-2 cümlelik net açıklama (AI/El çevirisi gibi üretim yöntemi yazma; eksik/beta durumu varsa belirt).",
  "filesDir": "temizyama-export klasörünün tam yolu",
  "includedFiles": ["Yalnızca dahil edilen nihai dosya adları"],
  "installPaths": [
    { "platform": "Steam", "path": "Dosyaların kopyalanacağı TAM standart hedef klasör yolu" }
  ],
  "installSteps": [
    "Adım 1 (dosya adları `backtick`, önemli menüler **kalın**)",
    "Adım 2 (oyun içi dil/mod seçimi gerekiyorsa tam menü yolu)"
  ],
  "knownIssues": [
    "Varsa bilinen eksikler/hatalar (yoksa boş dizi [])"
  ],
  "changelogNotes": [
    "Bu sürümde yapılanların özeti"
  ]
}

## 5. Teslim Özeti
İşin bitince bana şunları tek mesajda özetle:
1. Yamayı bilgisayarımda nereye kurduğunu ve oyunda açıp nasıl test edeceğimi.
2. Varsa tespit ettiğin bilinen hataları veya eksik kalan kısımları.
3. Ben test edip onayladıktan sonra TemizYama'ya yükletmek için paylaşacağım `temizyama-handoff.json` dosyasının tam yolunu.
```

---

## 1. Başka Bir Modele / Sohbete Sorulacak Hazır Prompt (Mevcut Yama İçin)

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
