import mysql from 'mysql2/promise';

// ─── Globals ──────────────────────────────────────────────────────────────────
// Prevent multiple pool instances during Next.js hot-reload in development.
declare global {
  // eslint-disable-next-line no-var
  var mysqlPool: mysql.Pool | undefined;
}

// ─── Pool ─────────────────────────────────────────────────────────────────────
const pool: mysql.Pool =
  globalThis.mysqlPool ??
  mysql.createPool({
    host: process.env.MYSQL_HOST ?? 'localhost',
    port: parseInt(process.env.MYSQL_PORT ?? '3306', 10),
    user: process.env.MYSQL_USER ?? 'root',
    password: process.env.MYSQL_PASSWORD ?? '',
    database: process.env.MYSQL_DATABASE ?? 'product_search',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    charset: 'utf8mb4',
    timezone: '+07:00', // WIB (Jakarta)
  });

if (process.env.NODE_ENV !== 'production') {
  globalThis.mysqlPool = pool;
}

export default pool;
