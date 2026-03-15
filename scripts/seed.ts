/**
 * scripts/seed.ts
 *
 * Generates 500 random products and inserts them into MySQL.
 *
 * Usage:
 *   npm run seed
 *
 * Idempotent: drops and recreates the `products` table each run.
 */
import mysql from 'mysql2/promise';
import * as dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

// ─── Config ───────────────────────────────────────────────────────────────────
const TOTAL_PRODUCTS = 50;

// ─── Data ─────────────────────────────────────────────────────────────────────
const CATEGORIES: Record<string, string[]> = {
  sabun: [
    'Sabun mandi dengan aroma segar yang membersihkan kulit secara menyeluruh.',
    'Sabun antibakteri formula terbaru untuk perlindungan sepanjang hari.',
    'Sabun cair lembut cocok untuk kulit sensitif dan kering.',
    'Sabun batang premium mengandung ekstrak aloe vera dan vitamin E.',
    'Sabun herbal dengan bahan-bahan alami pilihan dari alam Indonesia.',
  ],
  parfum: [
    'Parfum dengan aroma floral yang tahan lama, cocok untuk aktivitas sehari-hari.',
    'Eau de parfum konsentrasi tinggi dengan wangi oriental yang elegan.',
    'Cologne segar beraroma citrus untuk pria aktif dan dinamis.',
    'Parfum unisex dengan campuran wangi kayu cedar dan musk putih.',
    'Body mist ringan beraroma buah tropis untuk kesegaran instan.',
  ],
  sampo: [
    'Sampo anti-ketombe dengan formula zinc pyrithione untuk rambut bersih sehat.',
    'Sampo khusus rambut berminyak yang membersihkan hingga ke akar.',
    'Sampo perawatan rambut kering dengan kandungan keratin dan argan oil.',
    'Sampo bayi formula no-tears yang lembut di kulit kepala sensitif.',
    'Sampo herbal aloe vera untuk rambut tebal, kuat, dan berkilau.',
  ],
  losion: [
    'Losion tubuh dengan SPF 30 untuk perlindungan dari sinar UV setiap hari.',
    'Losion pelembab intensif untuk kulit sangat kering di musim kering.',
    'Losion pemutih tubuh dengan ekstrak susu dan vitamin C alami.',
    'Body lotion aroma lavender untuk relaksasi setelah hari yang panjang.',
    'Losion after-shave menenangkan kulit sensitif pasca pencukuran.',
  ],
  lipstik: [
    'Lipstik matte tahan lama dengan pigmen tinggi untuk tampilan bold.',
    'Lip gloss berkilau memberikan efek bibir penuh dan menggoda.',
    'Lip tint dual-use untuk bibir dan pipi, warna natural sehari-hari.',
    'Lipstik creamy bertekstur lembut dengan kandungan vitamin E.',
    'Lip liner pensil untuk mendefinisikan bibir dengan presisi sempurna.',
  ],
  foundation: [
    'Foundation cair full-coverage untuk menutup noda dan meratakan warna kulit.',
    'BB cream multifungsi dengan SPF 15, pelembab dan coverage sekaligus.',
    'Foundation bedak cushion untuk sentuhan akhir yang flawless sepanjang hari.',
    'Serum foundation ringan untuk tampilan skin-like yang natural.',
    'Foundation stick praktis untuk touch-up kapan saja dan di mana saja.',
  ],
  pelembab: [
    'Pelembab wajah ringan dengan hyaluronic acid untuk hidrasi 24 jam.',
    'Night cream intensif bekerja memperbarui sel kulit saat tidur.',
    'Pelembab gel oil-free cocok untuk kulit berminyak dan kombinasi.',
    'Krim pelembab dengan retinol untuk mengurangi tanda-tanda penuaan.',
    'Pelembab mineral dengan zinc oxide untuk kulit berjerawat sensitif.',
  ],
  toner: [
    'Toner eksfoliasi AHA-BHA untuk mencerahkan dan memperhalus tekstur kulit.',
    'Hydrating toner dengan kandungan centella asiatica untuk kulit sensitif.',
    'Toner penyeimbang pH kulit setelah pembersihan untuk penyerapan serum optimal.',
    'Fermented toner untuk menutrisi dan memperkuat skin barrier secara alami.',
    'Clarifying toner dengan witch hazel untuk mengontrol minyak berlebih.',
  ],
  serum: [
    'Vitamin C serum brightening untuk mencerahkan kulit kusam dan meratakan warna.',
    'Niacinamide 10% serum untuk meminimalkan pori dan mengontrol sebum.',
    'Hyaluronic acid serum konsentrat tinggi untuk hidrasi mendalam kulit.',
    'Retinol 0.5% serum anti-aging untuk memudarkan garis halus dan kerutan.',
    'Peptide serum firming untuk mengencangkan dan mengangkat kulit wajah.',
  ],
  bedak: [
    'Bedak tabur translucent untuk setting makeup tahan lama sepanjang hari.',
    'Compact powder dua fungsi sebagai bedak dan foundation tipis.',
    'Loose powder mineral bebas paraben cocok untuk kulit berjerawat.',
    'Setting powder ultra-fine untuk tampilan matte dan bebas kilap.',
    'Face powder SPF 25 untuk touch-up dan perlindungan matahari sekaligus.',
  ],
  maskara: [
    'Maskara volumizing untuk bulu mata tebal dan bervolume secara instan.',
    'Maskara lengthening waterproof tahan air cocok untuk iklim tropis.',
    'Maskara defining untuk mendefinisikan setiap helai bulu mata dengan presisi.',
    'Maskara curling dengan sikat melengkung untuk efek bulu mata keriting.',
    'Fiber mascara dengan serat sutra untuk bulu mata panjang dramatis.',
  ],
  conditioner: [
    'Conditioner deep repair untuk rambut rusak akibat bahan kimia dan panas.',
    'Leave-in conditioner ringan untuk detangling dan melembabkan rambut.',
    'Conditioner argan oil untuk rambut halus, berkilau, dan mudah diatur.',
    'Protein conditioner memperkuat struktur rambut dari dalam ke luar.',
    'Conditioner khusus rambut berwarna untuk menjaga intensitas warna lebih lama.',
  ],
  'pembersih wajah': [
    'Facial wash gel untuk membersihkan kotoran dan minyak berlebih tanpa mengiritasi.',
    'Micellar water pembersih riasan waterproof tanpa perlu dibilas.',
    'Foam cleanser lembut untuk membersihkan kulit sensitif dan rosacea.',
    'Oil cleanser untuk metode double cleansing melarutkan SPF dan makeup.',
    'Clay cleanser pore-minimizing untuk kulit berminyak dan berjerawat.',
  ],
  sunscreen: [
    'Sunscreen SPF 50+ PA++++ formulasi ringan tidak meninggalkan white cast.',
    'Mineral sunscreen dengan zinc oxide dan titanium dioxide untuk kulit sensitif.',
    'Sunscreen stick praktis untuk reaplikasi sepanjang hari tanpa mengacak makeup.',
    'Sunscreen tinted dengan warna natural meratakan kulit sekaligus melindungi.',
    'Sunscreen gel water-based yang cepat menyerap dan tidak berminyak.',
  ],
  deodorant: [
    'Deodorant roll-on 48 jam perlindungan maksimal dari bau badan.',
    'Deodorant stick alkohol-free lembut untuk kulit ketiak sensitif.',
    'Natural deodorant dengan baking soda dan ekstrak bambu tanpa paraben.',
    'Deodorant spray segar beraroma citrus untuk aktivitas olahraga intens.',
    'Deodorant krim dengan kandungan moisturizer untuk ketiak lembut dan cerah.',
  ],
};

const SUFFIXES = 'abcdefghijklmnopqrstuvwxyz'.split('');
const CATEGORY_KEYS = Object.keys(CATEGORIES);

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomPrice(): number {
  const raw = 5000 + Math.floor(Math.random() * 495001);
  return Math.round(raw / 500) * 500;
}

function randomStock(): number {
  return Math.floor(Math.random() * 501);
}

function generateProducts(total: number) {
  const counters: Record<string, number> = {};

  return Array.from({ length: total }).map(() => {
    const category = pick(CATEGORY_KEYS);
    const descriptions = CATEGORIES[category];

    const idx = (counters[category] = (counters[category] ?? 0) + 1);

    let suffix = '';
    let n = idx;
    while (n > 0) {
      n--;
      suffix = SUFFIXES[n % 26] + suffix;
      n = Math.floor(n / 26);
    }

    return {
      name: `${category}-${suffix}`,
      category,
      description: pick(descriptions),
      price: randomPrice(),
      stock: randomStock(),
    };
  });
}

// ─── Main ─────────────────────────────────────────────────────────────────────
async function main() {
  const dbName = process.env.MYSQL_DATABASE ?? 'product_search';

  // Step 1: connect tanpa database untuk CREATE DATABASE
  const baseConn = await mysql.createConnection({
    host: process.env.MYSQL_HOST ?? 'localhost',
    port: parseInt(process.env.MYSQL_PORT ?? '3306', 10),
    user: process.env.MYSQL_USER ?? 'root',
    password: process.env.MYSQL_PASSWORD ?? '',
    charset: 'utf8mb4',
  });

  console.log('🔧  Membuat database jika belum ada...');
  // Pakai query() bukan execute() — DDL tidak support prepared statement
  await baseConn.query(
    `CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
  );
  await baseConn.end();

  // Step 2: reconnect dengan database yang sudah pasti ada
  const connection = await mysql.createConnection({
    host: process.env.MYSQL_HOST ?? 'localhost',
    port: parseInt(process.env.MYSQL_PORT ?? '3306', 10),
    user: process.env.MYSQL_USER ?? 'root',
    password: process.env.MYSQL_PASSWORD ?? '',
    database: dbName,
    charset: 'utf8mb4',
  });

  try {
    console.log('🗑   Menghapus tabel lama...');
    await connection.query('DROP TABLE IF EXISTS products');

    console.log('🏗   Membuat tabel products...');
    await connection.query(`
      CREATE TABLE products (
        id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        name        VARCHAR(255)   NOT NULL,
        category    VARCHAR(128)   NOT NULL,
        description TEXT           NOT NULL,
        price       DECIMAL(12, 2) NOT NULL,
        stock       INT UNSIGNED   NOT NULL DEFAULT 0,
        created_at  DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at  DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_category (category),
        INDEX idx_name     (name)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    console.log(`🌱  Membuat ${TOTAL_PRODUCTS} produk acak...`);
    const products = generateProducts(TOTAL_PRODUCTS);

    const BATCH = 100;
    for (let i = 0; i < products.length; i += BATCH) {
      const batch = products.slice(i, i + BATCH);
      const placeholders = batch.map(() => '(?, ?, ?, ?, ?)').join(', ');
      const values = batch.flatMap((p) => [
        p.name,
        p.category,
        p.description,
        p.price,
        p.stock,
      ]);
      // INSERT pakai execute() — ini aman karena bukan DDL
      await connection.execute(
        `INSERT INTO products (name, category, description, price, stock) VALUES ${placeholders}`,
        values,
      );
      process.stdout.write(
        `\r   Inserted ${Math.min(i + BATCH, products.length)} / ${products.length}`,
      );
    }

    console.log('\n✅  Selesai! Data berhasil dimasukkan ke MySQL.');
    console.log(
      '💡  Jalankan: npm run sync — untuk mensinkronisasi ke Elasticsearch.',
    );
  } finally {
    await connection.end();
  }
}

main().catch((err) => {
  console.error('❌  Seed gagal:', err);
  process.exit(1);
});
