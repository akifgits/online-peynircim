from flask import Flask, render_template, jsonify, request
import sqlite3
import json
from datetime import datetime
import os

app = Flask(__name__)
app.config['JSON_AS_ASCII'] = False  # Türkçe destek

DATABASE = 'peynir.db'

def db_baglantisi():
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    """Veritabanını oluştur ve başlangıç verileri ekle"""
    if not os.path.exists(DATABASE):
        conn = db_baglantisi()
        cursor = conn.cursor()
        
        # Tabloları oluştur
        cursor.execute('''
            CREATE TABLE peynirler (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                ad TEXT NOT NULL,
                yore TEXT NOT NULL,
                fiyat REAL NOT NULL,
                stok INTEGER NOT NULL,
                aciklama TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        cursor.execute('''
            CREATE TABLE siparisler (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                musteri_adı TEXT NOT NULL,
                email TEXT,
                telefon TEXT,
                adres TEXT,
                toplam_fiyat REAL,
                durum TEXT DEFAULT 'beklemede',
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        cursor.execute('''
            CREATE TABLE siparis_detaylari (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                siparis_id INTEGER,
                peynir_id INTEGER,
                miktar INTEGER,
                birim_fiyat REAL,
                FOREIGN KEY (siparis_id) REFERENCES siparisler(id),
                FOREIGN KEY (peynir_id) REFERENCES peynirler(id)
            )
        ''')
        
        # Başlangıç verileri
        peynirler = [
            ('Beyaz Peynir', 'Trakya', 45.00, 50, 'Traf kalitesi Beyaz Peynir'),
            ('Kaskaval', 'Anadolu', 55.00, 40, 'Eski üretim Kaskaval Peynir'),
            ('Çerkezce', 'Karadeniz', 60.00, 30, 'Dünür Çerkezce Peynir'),
            ('Halloumi', 'Güney Anadolu', 65.00, 25, 'Pişme Dirençli Halloumi'),
            ('Lor Peyniri', 'Marmara', 35.00, 60, 'Taze Lor Peyniri'),
            ('Caşar', 'Ege', 70.00, 20, 'Demir Yapısı Caşar Peynir')
        ]
        
        cursor.executemany(
            'INSERT INTO peynirler (ad, yore, fiyat, stok, aciklama) VALUES (?, ?, ?, ?, ?)',
            peynirler
        )
        
        conn.commit()
        conn.close()
        print("Veritabanı oluşturuldu ve verileri yüklendi!")

# =================== API ROUTES ===================

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/peynirler', methods=['GET'])
def get_peynirler():
    """Tüm peynirleri getir"""
    try:
        conn = db_baglantisi()
        cursor = conn.cursor()
        cursor.execute('SELECT * FROM peynirler')
        peynirler = []
        for row in cursor.fetchall():
            peynirler.append({
                'id': row['id'],
                'ad': row['ad'],
                'yore': row['yore'],
                'fiyat': row['fiyat'],
                'stok': row['stok'],
                'aciklama': row['aciklama']
            })
        conn.close()
        return jsonify(peynirler)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/peynirler/<int:id>', methods=['GET'])
def get_peynir(id):
    """Belirli peyniri getir"""
    try:
        conn = db_baglantisi()
        cursor = conn.cursor()
        cursor.execute('SELECT * FROM peynirler WHERE id = ?', (id,))
        row = cursor.fetchone()
        conn.close()
        
        if not row:
            return jsonify({'error': 'Peynir bulunamadı'}), 404
        
        return jsonify({
            'id': row['id'],
            'ad': row['ad'],
            'yore': row['yore'],
            'fiyat': row['fiyat'],
            'stok': row['stok'],
            'aciklama': row['aciklama']
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/peynirler/<int:id>/stok', methods=['PUT'])
def update_stok(id):
    """Stok azalt"""
    try:
        data = request.get_json()
        miktar = data.get('miktar', 1)
        
        conn = db_baglantisi()
        cursor = conn.cursor()
        
        # Mevcut stoku kontrol et
        cursor.execute('SELECT stok FROM peynirler WHERE id = ?', (id,))
        row = cursor.fetchone()
        
        if not row:
            conn.close()
            return jsonify({'error': 'Peynir bulunamadı'}), 404
        
        if row['stok'] < miktar:
            conn.close()
            return jsonify({'error': 'Yetersiz stok'}), 400
        
        # Stoku azalt
        cursor.execute('UPDATE peynirler SET stok = stok - ? WHERE id = ?', (miktar, id))
        conn.commit()
        conn.close()
        
        return jsonify({'success': True, 'message': 'Stok güncellendi'})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/siparisler', methods=['POST'])
def create_siparis():
    """Sipariş oluştur"""
    try:
        data = request.get_json()
        musteri_adı = data.get('musteri_adı')
        email = data.get('email')
        telefon = data.get('telefon')
        adres = data.get('adres')
        sepet = data.get('sepet', [])
        toplam_fiyat = data.get('toplam_fiyat', 0)
        
        if not sepet or not musteri_adı:
            return jsonify({'error': 'Geçersiz veriler'}), 400
        
        conn = db_baglantisi()
        cursor = conn.cursor()
        
        # Siparişi ekle
        cursor.execute(
            'INSERT INTO siparisler (musteri_adı, email, telefon, adres, toplam_fiyat, durum) VALUES (?, ?, ?, ?, ?, ?)',
            (musteri_adı, email, telefon, adres, toplam_fiyat, 'beklemede')
        )
        
        siparis_id = cursor.lastrowid
        
        # Sipariş detaylarını ekle ve stokları güncelle
        for item in sepet:
            cursor.execute(
                'INSERT INTO siparis_detaylari (siparis_id, peynir_id, miktar, birim_fiyat) VALUES (?, ?, ?, ?)',
                (siparis_id, item['id'], item['miktar'], item['fiyat'])
            )
            
            # Stoku azalt
            cursor.execute(
                'UPDATE peynirler SET stok = stok - ? WHERE id = ?',
                (item['miktar'], item['id'])
            )
        
        conn.commit()
        conn.close()
        
        return jsonify({
            'success': True,
            'siparis_id': siparis_id,
            'message': 'Sipariş başarıyla oluşturuldu'
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/siparisler', methods=['GET'])
def get_siparisler():
    """Siparişleri listele"""
    try:
        conn = db_baglantisi()
        cursor = conn.cursor()
        cursor.execute('SELECT * FROM siparisler ORDER BY created_at DESC')
        
        siparisler = []
        for row in cursor.fetchall():
            siparisler.append({
                'id': row['id'],
                'musteri_adı': row['musteri_adı'],
                'toplam_fiyat': row['toplam_fiyat'],
                'durum': row['durum'],
                'created_at': row['created_at']
            })
        
        conn.close()
        return jsonify(siparisler)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/siparisler/<int:id>/detay', methods=['GET'])
def get_siparis_detay(id):
    """Sipariş detaylarını getir"""
    try:
        conn = db_baglantisi()
        cursor = conn.cursor()
        cursor.execute(
            '''SELECT sd.*, p.ad, p.yore FROM siparis_detaylari sd 
               JOIN peynirler p ON sd.peynir_id = p.id 
               WHERE sd.siparis_id = ?''',
            (id,)
        )
        
        detaylar = []
        for row in cursor.fetchall():
            detaylar.append({
                'id': row['id'],
                'peynir_ad': row['ad'],
                'yore': row['yore'],
                'miktar': row['miktar'],
                'birim_fiyat': row['birim_fiyat']
            })
        
        conn.close()
        return jsonify(detaylar)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    init_db()
    print('🧀 Online Peynir Satış Sistemi başlatılıyor...')
    print('http://127.0.0.1:5000')
    app.run(debug=True, port=5000)
