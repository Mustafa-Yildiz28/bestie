<div align="center">

# 🏔️ Bestie

**Görevlerin, günlüğün ve kuralların tek yerde. Her tamamlanan görevle bir adım daha zirveye.**

[**🌐 Canlı demo: bestie-62af8.web.app**](https://bestie-62af8.web.app)

![Bestie'nin beş teması](docs/temalar.png)

</div>

---

## Bestie nedir?

Bestie, Google Görevler'in sadeliğini stoacı bir atmosferle birleştiren bir yapılacaklar uygulaması. Ekranın arkasında bir dağ var. Patikada yürüyen bir yolcu, sen görevlerini tamamladıkça adım adım zirveye tırmanıyor. Bütün görevler bitince bayrağa ulaşıyor.

Telefonda ve bilgisayarda çalışıyor, telefona uygulama olarak kurulabiliyor. Herkes kendi hesabıyla giriyor ve kimse başkasının verisini göremiyor.

<div align="center">
<img src="docs/tirmanis.gif" width="300" alt="Yolcu görevler tamamlandıkça zirveye tırmanıyor">
</div>

## ✨ Özellikler

### ✅ Görevler
- Google Görevler'deki gibi **listeler**, yıldız, sıralama (kendi sıram / tarih / yıldızlılar), ayrıntı, son tarih, tarih-saat ve **alt görevler**
- Görevleri listeler arasında taşıma, "Tamamlananlar" bölümü
- Her listenin **yenilenme** ayarı: yenilenmesin, her gün, her hafta (pazartesi) ya da her ay
- Aynı listede aynı görev iki kez eklenemez (büyük/küçük harf ve boşluk fark etmez)
- **Kolay silme:** telefonda sola kaydır, bilgisayarda çöp kutusu; 5 saniye içinde **"Geri al"**

### 🏔️ Tırmanış
- Patika, listedeki görev sayısı kadar eşit parçaya bölünüyor. Her görevde yolcu bir parça yürüyor.
- Yolcu virajlarda yön değiştiriyor ve yürürken bacaklarını oynatıyor; zirvede kollarını kaldırıp kutlama yapıyor 🎉
- Sahne her ekran boyutuna kendini uyarlıyor. Bayrak hiçbir zaman yazıların altında kalmıyor.

### 🌗 Günün saatine göre değişen temalar
| Saat | Tema | Ayrıntı |
|---|---|---|
| 05–08 | 🌅 **Şafak** | Güneş doğuyor, yolcunun uzun gölgesi düşüyor |
| 08–11 · 17–20 | 🌫️ **Sisli sırtlar** | Yavaşça kayan sis bulutları |
| 11–14 | 🌧️ **Yağmur** | Yağmur, uzakta şimşek, pelerinli yolcu |
| 14–17 | ❄️ **Kar** | Kar yağışı, yolcu karda ayak izi bırakıyor |
| 20–05 | 🔥 **Gece kampı** | Yıldızlar, hilal; yolcu yürürken fener taşıyor, durunca kamp ateşi yakıyor |

İstersen hesap menüsünden bir temayı sabitleyebilirsin.

### 🏛️ Stoacı sözler
Her tema değişiminde ekranın üstüne o temanın ruhuna uygun bir söz geliyor: Marcus Aurelius, Epiktetos ve Seneca'dan 43 söz. Bir temanın bütün sözleri gösterilmeden aynısı tekrar gelmiyor.

### 📔 Günlük
- Her güne bir sayfa, otomatik kaydetme ve **Kaydet** düğmesi
- Tarihi yazarak istediğin güne git (`22.04.2025`, `22/4/25`, `5.11`…)
- Sadece **bugüne ve düne** yazılabiliyor; geçmiş sayfalar yalnızca okunuyor

### 📜 Kurallar
Kendine koyduğun kuralların numaralı listesi. Ekle, düzenle, sırala, sil.

### 🔐 Hesaplar ve eşitleme
- E-posta ve şifreyle giriş, "Şifremi unuttum"
- Telefonda ve bilgisayarda aynı hesapla anlık eşitleme
- İnternet yokken de çalışır; bağlantı gelince eşitlenir
- Firestore güvenlik kuralları sayesinde herkes **yalnızca kendi verisini** okuyup yazabiliyor

<div align="center">
<img src="docs/masaustu.png" width="720" alt="Bestie bilgisayarda">
</div>

## 🛠️ Kullanılan teknolojiler

| | |
|---|---|
| **Arayüz** | Saf HTML, CSS ve JavaScript (ES modülleri). Çatı (framework) yok, derleme adımı yok. |
| **Sahne** | Elle çizilmiş SVG ve yağmur/kar için Canvas animasyonu |
| **Veri ve giriş** | Firebase Authentication ve Cloud Firestore |
| **Yayın** | Firebase Hosting |
| **Uygulama olarak kurulum** | PWA: Web App Manifest ve Service Worker |

## 📁 Proje yapısı

```
bestie/
├── public/                      # Yayınlanan uygulama
│   ├── index.html
│   ├── css/style.css            # Bütün görünüm, temalar ve animasyonlar
│   ├── js/app.js                # Ekranlar, görevler, günlük, kurallar
│   ├── js/scene.js              # Dağ sahnesi, yolcu, hava efektleri, tema saatleri
│   ├── js/quotes.js             # Stoacı sözler
│   ├── js/store.js              # Veri katmanı (Firebase veya demo)
│   ├── js/icons.js              # İkonlar
│   ├── js/firebase-config.js    # Firebase proje ayarları
│   ├── manifest.webmanifest     # Telefona kurulum
│   └── sw.js                    # Çevrimdışı çalışma
├── firestore.rules              # Güvenlik: herkes sadece kendi verisini görür
├── firebase.json                # Yayın ayarları
└── docs/                        # README görselleri
```

## 🚀 Kendi bilgisayarında çalıştırma

```bash
git clone https://github.com/Mustafa-Yildiz28/bestie.git
cd bestie/public
python -m http.server 8000
```

Sonra tarayıcıda **http://localhost:8000** adresini aç.

> `index.html` dosyasına çift tıklayarak açarsan çalışmaz. ES modülleri bir sunucu gerektiriyor.

**Demo modu:** `public/js/firebase-config.js` içindeki değerleri `"BURAYA"` yaparsan uygulama Firebase olmadan çalışır. Giriş taklit edilir ve veriler sadece o tarayıcıda tutulur.

## ☁️ Kendi Firebase projenle yayınlama

1. [Firebase konsolunda](https://console.firebase.google.com) bir proje aç ve bir **Web uygulaması** ekle.
2. Verilen ayarları `public/js/firebase-config.js` dosyasına yapıştır.
3. **Authentication**'da E-posta/Şifre yöntemini aç.
4. **Firestore Database** oluştur (production mode).
5. Yayınla:
   ```bash
   npm install -g firebase-tools
   firebase login
   firebase deploy --project <proje-kimliğin>
   ```
   Bu komut hem siteyi hem de `firestore.rules` güvenlik kurallarını yükler.

> `firebase-config.js` içindeki `apiKey` gizli bir şifre değildir; her Firebase web uygulamasında açıkça görünür. Verileri koruyan şey `firestore.rules` dosyasındaki kurallardır.

## 🧭 Nasıl çalışıyor?

- **Gece yarısı sıfırlama sunucu gerektirmiyor.** Bir görev tamamlandığında o dönemin anahtarı kaydediliyor: günün tarihi, haftanın pazartesisi ya da ayın kendisi. Yeni dönem başlayınca anahtar eşleşmediği için görev kendiliğinden "yapılmadı" görünüyor.
- **Tek dağ, beş tema.** Dağın şekli ve patika her temada aynı; sadece CSS değişkenleri değişiyor. Bu yüzden tema değişse de yolcu yerinde kalıyor ve renkler 2 saniyede yumuşakça geçiyor.
- **Veriler** Firestore'da `users/{kullanıcı}/lists | tasks | journal | rules` altında tutuluyor.

## 📚 Sözlerin kaynakları

Sözlerin Türkçeleri, ABD'de kamu malı olan İngilizce çevirilerden yapılmış **serbest çevirilerdir**. Her sözün yanında eser ve bölüm numarası yazılı.

- **Marcus Aurelius**, *Düşünceler*: George Long çevirisi ([Project Gutenberg](https://www.gutenberg.org/ebooks/15877))
- **Epiktetos**, *El Kitabı* ve *Söylevler*: T. W. Higginson çevirisi ([Project Gutenberg](https://www.gutenberg.org/ebooks/45109))
- **Seneca**, *Lucilius'a Mektuplar*: R. M. Gummere çevirisi ([Wikisource](https://en.wikisource.org/wiki/Moral_letters_to_Lucilius))

## 🗺️ Sırada ne var?

- [ ] Kurallarda da kaydırarak silme
- [ ] Görev hatırlatma bildirimleri
- [ ] Art arda zirveye çıkılan gün sayısı (🔥 seri)
- [ ] Google ile giriş

---

<div align="center">

**Mustafa Yıldız** tarafından ❤️ ile yapıldı · Eskişehir Teknik Üniversitesi

*"Hiçbir büyük şey bir anda oluşmaz."* (Epiktetos)

</div>
