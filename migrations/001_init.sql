-- =============================================================================
-- Migration: Initial Schema
-- Project : product-search
-- File    : migrations/001_init.sql
-- =============================================================================
-- Cara pakai:
--   npm run migrate          → jalankan via script Node.js
--   mysql -u root -p < migrations/001_init.sql  → jalankan langsung via CLI MySQL
-- =============================================================================

-- ─── Database ─────────────────────────────────────────────────────────────────
CREATE DATABASE IF NOT EXISTS `product_search`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `product_search`;

-- ─── Tabel: products ──────────────────────────────────────────────────────────
-- Source of truth untuk semua data produk.
-- Elasticsearch hanya menyimpan SALINAN untuk keperluan full-text search.
CREATE TABLE IF NOT EXISTS `products` (
  `id`          INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  `name`        VARCHAR(255)    NOT NULL          COMMENT 'Nama produk, contoh: sabun-a',
  `category`    VARCHAR(128)    NOT NULL          COMMENT 'Kategori produk, contoh: sabun',
  `description` TEXT            NOT NULL          COMMENT 'Deskripsi lengkap produk',
  `price`       DECIMAL(12, 2)  NOT NULL          COMMENT 'Harga dalam IDR',
  `stock`       INT UNSIGNED    NOT NULL DEFAULT 0 COMMENT 'Jumlah stok tersedia',
  `created_at`  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  PRIMARY KEY (`id`),
  INDEX `idx_category`   (`category`),
  INDEX `idx_name`       (`name`),
  INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci
  COMMENT='Tabel master produk — sumber data utama sebelum di-sync ke Elasticsearch';

-- =============================================================================
-- Verifikasi
-- =============================================================================
SELECT
  TABLE_NAME                              AS `Tabel`,
  TABLE_ROWS                              AS `Estimasi Baris`,
  TABLE_COMMENT                           AS `Keterangan`,
  CREATE_TIME                             AS `Dibuat`
FROM information_schema.TABLES
WHERE TABLE_SCHEMA = 'product_search'
ORDER BY TABLE_NAME;
