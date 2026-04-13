const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
const db = require('./database');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// =================== API ENDPOINTS ===================

// Tüm peynirleri getir
app.get('/api/peynirler', (req, res) => {
  db.all('SELECT * FROM peynirler', (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

// Belirli peyniri getir
app.get('/api/peynirler/:id', (req, res) => {
  const { id } = req.params;
  db.get('SELECT * FROM peynirler WHERE id = ?', [id], (err, row) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (!row) {
      res.status(404).json({ error: 'Peynir bulunamadı' });
      return;
    }
    res.json(row);
  });
});

// Stok güncelle (bir peynirden biraz azalt)
app.put('/api/peynirler/:id/stok', (req, res) => {
  const { id } = req.params;
  const { miktar } = req.body;

  // Mevcut stoku kontrol et
  db.get('SELECT stok FROM peynirler WHERE id = ?', [id], (err, row) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (!row) {
      res.status(404).json({ error: 'Peynir bulunamadı' });
      return;
    }
    if (row.stok < miktar) {
      res.status(400).json({ error: 'Yetersiz stok' });
      return;
    }

    // Stoku azalt
    db.run(
      'UPDATE peynirler SET stok = stok - ? WHERE id = ?',
      [miktar, id],
      function(err) {
        if (err) {
          res.status(500).json({ error: err.message });
          return;
        }
        res.json({ success: true, message: 'Stok güncellendi' });
      }
    );
  });
});

// Stok ekle (geri iade için)
app.put('/api/peynirler/:id/stok-ekle', (req, res) => {
  const { id } = req.params;
  const { miktar } = req.body;

  db.run(
    'UPDATE peynirler SET stok = stok + ? WHERE id = ?',
    [miktar, id],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({ success: true, message: 'Stok eklendi' });
    }
  );
});

// Sipariş oluştur
app.post('/api/siparis', (req, res) => {
  const { musteri_adı, sepet, toplam_fiyat } = req.body;

  if (!sepet || sepet.length === 0) {
    res.status(400).json({ error: 'Sepet boş veya geçersiz' });
    return;
  }

  // Siparişi ekle
  db.run(
    'INSERT INTO siparisler (musteri_adı, toplam_fiyat, durum) VALUES (?, ?, ?)',
    [musteri_adı, toplam_fiyat, 'beklemede'],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }

      const siparis_id = this.lastID;
      let completed = 0;

      // Sipariş detaylarını ekle
      sepet.forEach(item => {
        db.run(
          'INSERT INTO siparis_detaylari (siparis_id, peynir_id, miktar, birim_fiyat) VALUES (?, ?, ?, ?)',
          [siparis_id, item.id, item.miktar, item.fiyat],
          (err) => {
            if (err) {
              console.error('Sipariş detayı hatası:', err);
            }
            completed++;

            // Tüm detaylar eklendikten sonra stokları güncelle
            if (completed === sepet.length) {
              sepet.forEach(item => {
                db.run(
                  'UPDATE peynirler SET stok = stok - ? WHERE id = ?',
                  [item.miktar, item.id]
                );
              });

              res.json({
                success: true,
                siparis_id: siparis_id,
                message: 'Sipariş başarıyla oluşturuldu'
              });
            }
          }
        );
      });
    }
  );
});

// Siparişleri listele
app.get('/api/siparisler', (req, res) => {
  db.all('SELECT * FROM siparisler ORDER BY created_at DESC', (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

// Sipariş detaylarını getir
app.get('/api/siparisler/:id/detay', (req, res) => {
  const { id } = req.params;
  db.all(
    `SELECT sd.*, p.ad, p.yore FROM siparis_detaylari sd 
     JOIN peynirler p ON sd.peynir_id = p.id 
     WHERE sd.siparis_id = ?`,
    [id],
    (err, rows) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json(rows);
    }
  );
});

// Ana sayfa
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Server başlat
app.listen(PORT, () => {
  console.log(`Online Peynir Satış Sistemi ${PORT} portunda çalışıyor...`);
  console.log(`http://localhost:${PORT}`);
});
