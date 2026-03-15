/**
 * scripts/sync-elasticsearch.ts
 *
 * Standalone CLI script to sync all MySQL products into Elasticsearch.
 * Mirrors the logic in /api/sync but can be run without the web server.
 *
 * Usage:
 *   npm run sync
 */
import mysql from 'mysql2/promise';
import { Client } from '@elastic/elasticsearch';
import * as dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

// ─── Mapping ──────────────────────────────────────────────────────────────────
const PRODUCT_INDEX = 'products';

const PRODUCT_MAPPING = {
  mappings: {
    properties: {
      id:          { type: 'integer' as const },
      name:        { type: 'text' as const, analyzer: 'standard', fields: { keyword: { type: 'keyword' as const } } },
      category:    { type: 'text' as const, analyzer: 'standard', fields: { keyword: { type: 'keyword' as const } } },
      description: { type: 'text' as const, analyzer: 'standard' },
      price:       { type: 'float' as const },
      stock:       { type: 'integer' as const },
      created_at:  { type: 'date' as const },
    },
  },
};

// ─── Main ─────────────────────────────────────────────────────────────────────
async function main() {
  // ── MySQL connection ──────────────────────────────────────────────────────
  const db = await mysql.createConnection({
    host:     process.env.MYSQL_HOST ?? 'localhost',
    port:     parseInt(process.env.MYSQL_PORT ?? '3306', 10),
    user:     process.env.MYSQL_USER ?? 'root',
    password: process.env.MYSQL_PASSWORD ?? '',
    database: process.env.MYSQL_DATABASE ?? 'product_search',
    charset:  'utf8mb4',
  });

  // ── Elasticsearch client ──────────────────────────────────────────────────
  const es = new Client({
    node: process.env.ELASTICSEARCH_URL ?? 'http://localhost:9200',
    auth:
      process.env.ELASTICSEARCH_USERNAME && process.env.ELASTICSEARCH_PASSWORD
        ? { username: process.env.ELASTICSEARCH_USERNAME, password: process.env.ELASTICSEARCH_PASSWORD }
        : undefined,
  });

  try {
    // Ping Elasticsearch
    const alive = await es.ping().catch(() => false);
    if (!alive) {
      throw new Error('Elasticsearch tidak dapat dijangkau. Pastikan service berjalan.');
    }
    console.log('✅  Elasticsearch terhubung.');

    // Create or re-create index
    const exists = await es.indices.exists({ index: PRODUCT_INDEX });
    if (exists) {
      console.log(`🗑   Menghapus index "${PRODUCT_INDEX}"...`);
      await es.indices.delete({ index: PRODUCT_INDEX });
    }
    await es.indices.create({ index: PRODUCT_INDEX, ...PRODUCT_MAPPING });
    console.log(`🏗   Index "${PRODUCT_INDEX}" dibuat ulang.`);

    // Fetch from MySQL
    const [rows] = await db.execute('SELECT * FROM products');
    const products = rows as Array<{
      id: number; name: string; category: string;
      description: string; price: number; stock: number; created_at: Date;
    }>;

    if (products.length === 0) {
      console.log('⚠️   Tidak ada produk di MySQL. Jalankan `npm run seed` dulu.');
      return;
    }

    console.log(`📦  ${products.length} produk ditemukan di MySQL.`);

    // Bulk index in batches
    const BATCH = 200;
    let synced = 0;

    for (let i = 0; i < products.length; i += BATCH) {
      const batch = products.slice(i, i + BATCH);
      const operations = batch.flatMap((p) => [
        { index: { _index: PRODUCT_INDEX, _id: String(p.id) } },
        { ...p, created_at: p.created_at instanceof Date ? p.created_at.toISOString() : p.created_at },
      ]);

      const result = await es.bulk({ operations });
      const errors = result.items.filter((item) => item.index?.error);

      if (errors.length) {
        console.warn(`   ⚠️  ${errors.length} error pada batch ini.`);
      }

      synced += batch.length - errors.length;
      process.stdout.write(`\r   Disinkronkan: ${synced} / ${products.length}`);
    }

    // Refresh so documents are immediately searchable
    await es.indices.refresh({ index: PRODUCT_INDEX });

    console.log(`\n✅  Sinkronisasi selesai: ${synced} produk berhasil diindeks.`);
  } finally {
    await db.end();
  }
}

main().catch((err) => {
  console.error('❌  Sync gagal:', err);
  process.exit(1);
});
