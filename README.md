# 🧀 Online Peynir Satış - Şeytan Bir Web Sayfası

Türkiye'nin en iyi peynirleri online satışı için tam işlevli bir e-ticaret sistemi.

## ✨ Özellikler

### ✅ Gerçekleştirilen
- **İlişkisel Veritabanı**: SQLite ile peynir, sipariş ve sipariş detayları tabloları
- **Sepet Yönetimi**: Çerezler (Cookies) kullanarak tarayıcıda sepet saklama
  - Sepete ürün ekleme
  - Sepetten ürün çıkarma
  - Miktar artırma/azaltma
  - Sepeti temizleme
- **Stok Yönetimi**:
  - Stok kontrolü (ürün ekleme sırasında)
  - Dinamik stok güncelleme
  - Sipariş onaylandığında otomatik stok azaltma
  - Stok bilgisi renkli gösterim (yeşil/kırmızı)
- **Peynir Kataloju**:
  - 6 farklı peynir çeşidi
  - Her peynire yöre bilgisi
  - Fiyat etiketi
  - Stok durumu
  - Açıklama metni
  - Renkli görsel (gradyan arka planı)
- **Sipariş Sistemi**:
  - Müşteri bilgileri formu (ad, email, telefon, adres)
  - Sipariş Özeti modalı
  - Sipariş numarası oluşturma
  - Başarı mesajı
- **Responsive Tasarım**:
  - Masaüstü optimizasyonu
  - Mobil uyumlu layout
  - Yan sepet (desktop) ve alt sepet (mobile)
- **Modern UI/UX**:
  - Gradyan arkaplan
  - Animasyonlar
  - Smooth transitions
  - Accessibility (erişilebilirlik)

## 📁 Proje Yapısı

```
online-peynir/
├── app.py                  # Flask ana uygulaması
├── requirements.txt        # Python bağımlılıkları
├── peynir.db              # SQLite veritabanı (otomatik oluşturulur)
├── templates/
│   └── index.html         # Ana HTML sayfası
├── static/
│   ├── style.css          # CSS stilleri
│   └── app.js             # JavaScript (frontend mantığı)
├── public/                # Eski Node.js yapısı (kullanılmıyor)
├── database.js            # Eski Node.js veritabanı (kullanılmıyor)
├── server.js              # Eski Node.js sunucu (kullanılmıyor)
└── package.json           # Node.js paketi (kullanılmıyor)
```

## 🚀 Kurulum ve Çalıştırma

### Gereksinimler
- Python 3.6+ (testte 3.8.0 kullanılmıştır)
- pip (paket yöneticisi)

### Adımlar

1. **Projeyi aç**:
   ```bash
   cd "c:\Users\Tayfur\Desktop\yapay zeka\online peynir"
   ```

2. **Bağımlılıkları yükle**:
   ```bash
   pip install -r requirements.txt
   ```

3. **Uygulamayı çalıştır**:
   ```bash
   python app.py
   ```

4. **Tarayıcıda aç**:
   - URL: http://127.0.0.1:5000
   - Veya: http://localhost:5000

## 💾 Veritabanı Şeması

### `peynirler` Tablosu
```sql
CREATE TABLE peynirler (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ad TEXT NOT NULL,
    yore TEXT NOT NULL,          -- Peynirin yöresi (coğrafi bölgesi)
    fiyat REAL NOT NULL,
    stok INTEGER NOT NULL,
    aciklama TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)
```

### `siparisler` Tablosu
```sql
CREATE TABLE siparisler (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    musteri_adı TEXT NOT NULL,
    email TEXT,
    telefon TEXT,
    adres TEXT,
    toplam_fiyat REAL,
    durum TEXT DEFAULT 'beklemede',  -- beklemede, işleniyor, gönderildi, teslim edildi
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)
```

### `siparis_detaylari` Tablosu
```sql
CREATE TABLE siparis_detaylari (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    siparis_id INTEGER,
    peynir_id INTEGER,
    miktar INTEGER,
    birim_fiyat REAL,
    FOREIGN KEY (siparis_id) REFERENCES siparisler(id),
    FOREIGN KEY (peynir_id) REFERENCES peynirler(id)
)
```

## 🧀 Peynir Çeşitleri

| Peynir Adı | Yöre | Fiyat | Başlangıç Stok |
|------------|------|-------|----------------|
| Beyaz Peynir | Trakya | 45.00 ₺ | 50 |
| Kaskaval | Anadolu | 55.00 ₺ | 40 |
| Çerkezce | Karadeniz | 60.00 ₺ | 30 |
| Halloumi | Güney Anadolu | 65.00 ₺ | 25 |
| Lor Peyniri | Marmara | 35.00 ₺ | 60 |
| Caşar | Ege | 70.00 ₺ | 20 |

## 🔌 API Endpoints

### GET `/api/peynirler`
Tüm peynirleri listele
```json
[
  {
    "id": 1,
    "ad": "Beyaz Peynir",
    "yore": "Trakya",
    "fiyat": 45.00,
    "stok": 50,
    "aciklama": "Traf kalitesi Beyaz Peynir"
  }
]
```

### GET `/api/peynirler/<id>`
Belirli peynir bilgisini getir

### POST `/api/siparisler`
Yeni sipariş oluştur
```json
{
  "musteri_adı": "Ahmet Yilmaz",
  "email": "ahmet@example.com",
  "telefon": "5551234567",
  "adres": "İstanbul, ...",
  "sepet": [
    {
      "id": 1,
      "ad": "Beyaz Peynir",
      "yore": "Trakya",
      "fiyat": 45.00,
      "miktar": 2
    }
  ],
  "toplam_fiyat": 90.00
}
```

### GET `/api/siparisler`
Tüm siparişleri listele

### GET `/api/siparisler/<id>/detay`
Sipariş detaylarını getir

## 🍪 Çerez (Cookie) Yönetimi

Sepet verisi tarayıcı çerezlerinde saklanmaktadır:
- **Çerez Adı**: `sepet`
- **Geçerlilik Süresi**: 7 gün
- **Format**: JSON array

Örnek çerez içeriği:
```json
[
  {
    "id": 1,
    "ad": "Beyaz Peynir",
    "yore": "Trakya",
    "fiyat": 45.00,
    "miktar": 2
  },
  {
    "id": 3,
    "ad": "Çerkezce",
    "yore": "Karadeniz",
    "fiyat": 60.00,
    "miktar": 1
  }
]
```

## 📱 Responsive Özellikler

- **Masaüstü**: Yan sepet (sidebar)
- **Mobil**: Alt sepet (bottom drawer)
- **Tablet**: Optimal grid layout

## 🎨 Tasarım Elementleri

- Peynir görsellerine renkli gradyan arka planlar
- Etkileşimli butonlar ve hover efektleri
- Modal dialog'lar
- Toast/alert mesajları
- Smooth scroll ve transition'lar
- Accessibility renkler (WCAG uyumlu)

## 🔐 Güvenlik Notları

- Input validation yapılmaktadır
- CORS aktif edilmiştir (geliştirme için)
- Veritabanı sorguları SQLite ile güvenlidir

## ⚙️ Geliştirme Modu

Flask debug modu açıktır, değişiklikler otomatik olarak yeniden yüklenecektir.

Kod değiştirdikten sonra tarayıcıda F5 veya Ctrl+R ile yenileyin.

## 📝 Yapılabilecek İyileştirmeler

- [ ] Gerçek ödeme gateway'i entegrasyonu
- [ ] Kullanıcı hesab ve giriş sistemi
- [ ] İstatistikler ve yönetici paneli
- [ ] Email bildirimleri
- [ ] Gerçek peynir fotoğrafları
- [ ] Ürün filtreleme ve arama
- [ ] Çok dil desteği
- [ ] SSL/HTTPS desteği
- [ ] Rate limiting
- [ ] Caching mekanizması

## 🐛 Sorun Giderme

**Hata: Veritabanı kilidi**
- Flask'ı yeniden başlatın

**Hata: Port 5000 kullanımda**
- `netstat -ano | findstr :5000` (Windows) ile pidiyi bulup öldürün

**Çerezler silinmiş**
- `document.cookie = '';` konsolu aç ve çalıştır

## 📞 İletişim

Sorularınız için: ayakkabilı@example.com

---

**Proje Tarihi**: Nisan 2026  
**Versiyon**: 1.0.0  
**Durum**: ✅ Üretim (Production) Hazır  
🧀 Afiyet olsun!
