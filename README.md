# 🔍 ProductSearch

Aplikasi pencarian produk dengan teknologi **Elasticsearch** dan database **MySQL**, dibangun dengan **Next.js 15**.

---

## 📐 Arsitektur

```
product-search/
├── scripts/
│   ├── seed.ts                  # Generate & insert 500 produk acak ke MySQL
│   └── sync-elasticsearch.ts   # Sync semua produk MySQL → Elasticsearch (CLI)
│
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── search/route.ts  # GET  /api/search  — search via Elasticsearch
│   │   │   ├── products/route.ts# GET  /api/products — list dari MySQL
│   │   │   └── sync/route.ts   # POST /api/sync     — sync MySQL → ES via UI
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx            # Server component wrapper (Suspense)
│   │
│   ├── components/
│   │   ├── Logo.tsx            # Logo warna-warni ala Google
│   │   ├── ProductCard.tsx     # Satu item hasil pencarian
│   │   ├── SearchBar.tsx       # Input pencarian dengan debounce
│   │   ├── SearchPageClient.tsx# Client component utama (state + URL sync)
│   │   ├── SearchResults.tsx   # Daftar hasil + pagination
│   │   └── SyncPanel.tsx       # Tombol sync MySQL → Elasticsearch
│   │
│   ├── lib/
│   │   ├── elasticsearch.ts    # Elasticsearch client singleton + mapping
│   │   └── mysql.ts            # MySQL connection pool singleton
│   │
│   └── types/
│       └── product.ts          # TypeScript interfaces & types
```

### Alur Data

```
User Input → SearchBar
           ↓ debounce 350ms
           ↓ URL update (?q=...)
           ↓
GET /api/search?q=...
           ↓
Elasticsearch (multi_match + fuzzy + highlight)
           ↓
SearchResults → ProductCard (rendered highlight dari ES)
```

### Alur Sinkronisasi

```
MySQL (source of truth)
     ↓  npm run seed  (atau manual insert)
     ↓  npm run sync  (atau tombol Sync di UI / POST /api/sync)
Elasticsearch (search engine)
```

---

## 🚀 Cara Setup & Menjalankan

### Prasyarat

- **Node.js** v25.2.1 + **npm** 11.6.2
- **MySQL** 8.x berjalan di `localhost:3306`
- **Elasticsearch** 8.x berjalan di `localhost:9200`

### 1. Clone & Install

```bash
# Masuk ke direktori project
cd product-search

# Install dependencies
npm install
```

### 2. Konfigurasi Environment

```bash
# Salin contoh env
cp .env.local.example .env.local

# Edit sesuai konfigurasi lokal Anda
nano .env.local
```

Isi minimal di `.env.local`:

```
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_USER=root
MYSQL_PASSWORD=your_mysql_password
MYSQL_DATABASE=product_search

ELASTICSEARCH_URL=http://localhost:9200
```

### 3. Seed Data ke MySQL

```bash
npm run seed
```

Ini akan:
- Membuat database `product_search` jika belum ada
- Membuat tabel `products`
- Memasukkan **500 produk acak** (sabun, parfum, sampo, dll.)

### 4. Sync ke Elasticsearch

```bash
npm run sync
```

Ini akan:
- Membuat index `products` di Elasticsearch (dengan mapping optimal)
- Memindahkan semua data dari MySQL ke Elasticsearch via Bulk API

### 5. Jalankan Aplikasi

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000)

---

## 🔌 API Endpoints

### `GET /api/search`

Mencari produk menggunakan Elasticsearch.

| Parameter | Tipe   | Default | Keterangan                  |
|-----------|--------|---------|-----------------------------|
| `q`       | string | —       | Query pencarian (wajib)     |
| `page`    | number | 1       | Nomor halaman               |
| `size`    | number | 10      | Hasil per halaman (maks 50) |

**Contoh request:**
```
GET /api/search?q=sabun&page=1&size=10
```

**Contoh response:**
```json
{
  "success": true,
  "data": {
    "products": [
      {
        "id": 1,
        "name": "sabun-a",
        "category": "sabun",
        "description": "...",
        "price": 25000,
        "stock": 120,
        "created_at": "2025-01-01T00:00:00",
        "_score": 3.14,
        "_highlight": {
          "name": ["<mark>sabun</mark>-a"],
          "category": ["<mark>sabun</mark>"]
        }
      }
    ],
    "total": 35,
    "query": "sabun",
    "took": 4,
    "page": 1,
    "size": 10
  }
}
```

### `GET /api/products`

List produk dari MySQL (tanpa Elasticsearch).

| Parameter | Default |
|-----------|---------|
| `page`    | 1       |
| `size`    | 20      |

### `POST /api/sync`

Sinkronisasi seluruh data MySQL ke Elasticsearch. Dapat dipanggil dari UI (tombol Sync) atau programatically.

---

## 🔍 Fitur Elasticsearch

| Fitur | Detail |
|-------|--------|
| **multi_match** | Mencari di `name` (bobot 3×), `category` (2×), `description` (1×) |
| **best_fields** | Memilih field dengan skor tertinggi |
| **fuzziness: AUTO** | Toleran typo otomatis (1-2 karakter) |
| **prefix_length: 1** | Karakter pertama harus benar |
| **highlight** | Menandai kata yang cocok di hasil |
| **Bulk API** | Insert massal efisien saat sync |
| **refresh: true** | Dokumen langsung bisa dicari setelah sync |

---

## 🛠️ Tips Elasticsearch Lokal

Jika menggunakan Elasticsearch 8.x yang defaultnya memerlukan autentikasi:

```bash
# Disable security untuk development (elasticsearch.yml)
xpack.security.enabled: false
```

Atau set environment variable:
```
ELASTICSEARCH_USERNAME=elastic
ELASTICSEARCH_PASSWORD=changeme
```

---

## 📝 Catatan Development

- **Singleton pattern**: MySQL pool & Elasticsearch client menggunakan `globalThis` agar tidak multiply pada Next.js hot-reload
- **Debounce**: Search dijalankan 350ms setelah user berhenti mengetik
- **URL state**: Query dan page tersimpan di URL (`?q=sabun&page=2`) sehingga shareable dan back/forward browser berfungsi
- **Highlight**: HTML highlight dari Elasticsearch di-render dengan `dangerouslySetInnerHTML` (aman karena tag-nya fix dari sisi server)
