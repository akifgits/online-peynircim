const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'peynir.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Veritabanı bağlantı hatası:', err);
  } else {
    console.log('SQLite veritabanı bağlandı: ' + dbPath);
  }
});

// Tabloları oluştur
db.serialize(() => {
  // Peynir türleri tablosu
  db.run(`
    CREATE TABLE IF NOT EXISTS peynirler (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ad TEXT NOT NULL,
      yore TEXT NOT NULL,
      fiyat REAL NOT NULL,
      stok INTEGER NOT NULL,
      resim TEXT,
      aciklama TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) console.error('Peynirler tablosu hatası:', err);
    else console.log('Peynirler tablosu oluşturuldu');
  });

  // Siparişler tablosu
  db.run(`
    CREATE TABLE IF NOT EXISTS siparisler (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      musteri_adı TEXT,
      toplam_fiyat REAL,
      durum TEXT DEFAULT 'beklemede',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) console.error('Siparişler tablosu hatası:', err);
    else console.log('Siparişler tablosu oluşturuldu');
  });

  // Sipariş detayları tablosu
  db.run(`
    CREATE TABLE IF NOT EXISTS siparis_detaylari (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      siparis_id INTEGER,
      peynir_id INTEGER,
      miktar INTEGER,
      birim_fiyat REAL,
      FOREIGN KEY (siparis_id) REFERENCES siparisler(id),
      FOREIGN KEY (peynir_id) REFERENCES peynirler(id)
    )
  `, (err) => {
    if (err) console.error('Sipariş detayları tablosu hatası:', err);
    else console.log('Sipariş detayları tablosu oluşturuldu');
  });

  // Başlangıç verilerini ekle
  ekleBaslangicVerileri();
});

function ekleBaslangicVerileri() {
  db.get("SELECT COUNT(*) as count FROM peynirler", (err, row) => {
    if (row.count === 0) {
      const peynirler = [
        {
          ad: 'Beyaz Peynir',
          yore: 'Trakya',
          fiyat: 45.00,
          stok: 50,
          aciklama: 'Traf kalitesi Beyaz Peynir'
        },
        {
          ad: 'Kaskaval',
          yore: 'Anadolu',
          fiyat: 55.00,
          stok: 40,
          aciklama: 'Eski üretim Kaskaval Peynir'
        },
        {
          ad: 'Çerkezce',
          yore: 'Karadeniz',
          fiyat: 60.00,
          stok: 30,
          aciklama: 'Dünür Çerkezce Peynir'
        },
        {
          ad: 'Halloumi',
          yore: 'Güney Anadolu',
          fiyat: 65.00,
          stok: 25,
          aciklama: 'Pişme Dirençli Halloumi'
        },
        {
          ad: 'Lor Peyniri',
          yore: 'Marmara',
          fiyat: 35.00,
          stok: 60,
          aciklama: 'Taze Lor Peyniri'
        },
        {
          ad: 'Caşar',
          yore: 'Ege',
          fiyat: 70.00,
          stok: 20,
          aciklama: 'Demir Yapısı Caşar Peynir'
        }
      ];

      peynirler.forEach(p => {
        db.run(
          `INSERT INTO peynirler (ad, yore, fiyat, stok, aciklama) VALUES (?, ?, ?, ?, ?)`,
          [p.ad, p.yore, p.fiyat, p.stok, p.aciklama],
          (err) => {
            if (err) console.error('Veri ekleme hatası:', err);
            else console.log(p.ad + ' eklendi');
          }
        );
      });
    }
  });
}

module.exports = db;
