/**
 * scripts/migrate.ts
 *
 * Membaca dan menjalankan semua file *.sql di folder /migrations
 * secara berurutan (sorted by filename).
 *
 * Usage:
 *   npm run migrate
 */
import mysql from 'mysql2/promise';
import * as fs from 'fs';
import * as path from 'path';
import * as dotenv from 'dotenv';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

// ─── Helper: box-draw log ─────────────────────────────────────────────────────
const log = {
  info: (msg: string) => console.log(`  i  ${msg}`),
  success: (msg: string) => console.log(`  OK ${msg}`),
  error: (msg: string) => console.error(`  !! ${msg}`),
  title: (msg: string) =>
    console.log(`\n${'-'.repeat(60)}\n  ${msg}\n${'-'.repeat(60)}`),
};

// ─── Main ─────────────────────────────────────────────────────────────────────
async function main() {
  log.title('ProductSearch - Database Migration');

  // Connect tanpa database dulu agar bisa CREATE DATABASE
  const connection = await mysql.createConnection({
    host: process.env.MYSQL_HOST ?? 'localhost',
    port: parseInt(process.env.MYSQL_PORT ?? '3306', 10),
    user: process.env.MYSQL_USER ?? 'root',
    password: process.env.MYSQL_PASSWORD ?? '',
    charset: 'utf8mb4',
    multipleStatements: false,
  });

  log.success(
    `Terhubung ke MySQL di ${process.env.MYSQL_HOST ?? 'localhost'}:${process.env.MYSQL_PORT ?? '3306'}`,
  );

  try {
    // Ambil semua file .sql di folder migrations/, sorted A->Z
    const migrationsDir = path.resolve(process.cwd(), 'migrations');
    const files = fs
      .readdirSync(migrationsDir)
      .filter((f) => f.endsWith('.sql'))
      .sort();

    if (files.length === 0) {
      log.info('Tidak ada file migrasi ditemukan di folder /migrations.');
      return;
    }

    log.info(`Ditemukan ${files.length} file migrasi: ${files.join(', ')}`);

    for (const file of files) {
      const filePath = path.join(migrationsDir, file);
      const sql = fs.readFileSync(filePath, 'utf-8');

      log.info(`Menjalankan: ${file} ...`);

      // Strip baris komentar (--) dari tiap blok terlebih dahulu,
      // baru split per ";" dan filter yang kosong.
      // Ini mencegah komentar di awal blok membuang statement SQL di bawahnya.
      const statements = sql
        .split(';')
        .map((chunk) =>
          chunk
            .split('\n')
            .filter((line) => !line.trim().startsWith('--'))
            .join('\n')
            .trim(),
        )
        .filter((s) => s.length > 0);

      for (const stmt of statements) {
        try {
          // Gunakan query() bukan execute() — DDL statements (CREATE DATABASE,
          // USE, DROP, CREATE TABLE) tidak kompatibel dengan prepared statement
          // protocol yang dipakai execute().
          await connection.query(stmt);
        } catch (err: any) {
          // Idempotent: skip jika database/tabel sudah ada
          if (
            err.code === 'ER_TABLE_EXISTS_ERROR' ||
            err.code === 'ER_DB_CREATE_EXISTS'
          ) {
            log.info(`Sudah ada, dilewati: ${err.sqlMessage}`);
          } else {
            throw err;
          }
        }
      }

      log.success(`${file} selesai.`);
    }

    // ── Tampilkan ringkasan tabel ──────────────────────────────────────────
    const dbName = process.env.MYSQL_DATABASE ?? 'product_search';
    const [tables]: any = await connection.query(
      `SELECT TABLE_NAME AS Tabel, TABLE_ROWS AS 'Estimasi Baris', TABLE_COMMENT AS Keterangan
       FROM information_schema.TABLES
       WHERE TABLE_SCHEMA = '${dbName}'
       ORDER BY TABLE_NAME`,
    );

    if (tables.length > 0) {
      console.log('\n  Tabel yang tersedia di database:\n');
      console.table(tables);
    }

    log.title('Migrasi selesai! Buka DBeaver dan refresh koneksi.');
    console.log(
      `  Host     : ${process.env.MYSQL_HOST ?? 'localhost'}:${process.env.MYSQL_PORT ?? '3306'}`,
    );
    console.log(`  Database : ${dbName}`);
    console.log(`  User     : ${process.env.MYSQL_USER ?? 'root'}`);
    console.log('\n  Langkah berikutnya:');
    console.log('    npm run seed   -> isi 500 produk acak ke tabel products');
    console.log('    npm run sync   -> sync produk ke Elasticsearch\n');
  } finally {
    await connection.end();
  }
}

main().catch((err) => {
  log.error(`Migrasi gagal: ${err.message}`);
  console.error(err);
  process.exit(1);
});
