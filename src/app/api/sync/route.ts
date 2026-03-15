import { NextResponse } from 'next/server';
import pool from '@/lib/mysql';
import { esClient, PRODUCT_INDEX, PRODUCT_MAPPING } from '@/lib/elasticsearch';
import type { SyncApiResponse, Product } from '@/types/product';

export const dynamic = 'force-dynamic';

/**
 * POST /api/sync
 *
 * Syncs all products from MySQL into the Elasticsearch `products` index.
 * - Creates the index (with mapping) if it doesn't exist.
 * - Uses bulk API for efficiency.
 * - Refreshes the index after bulk insert so documents are immediately searchable.
 *
 * This endpoint is idempotent: re-running it re-indexes all documents.
 */
export async function POST(): Promise<NextResponse<SyncApiResponse>> {
  try {
    // ── Ensure the index exists ──────────────────────────────────────────────
    const indexExists = await esClient.indices.exists({ index: PRODUCT_INDEX });

    if (!indexExists) {
      await esClient.indices.create({
        index: PRODUCT_INDEX,
        ...PRODUCT_MAPPING,
      });
      console.log(`[Sync] Index "${PRODUCT_INDEX}" created.`);
    }

    // ── Fetch all products from MySQL ────────────────────────────────────────
    const [rows] = await pool.execute('SELECT * FROM products');
    const products = rows as Product[];

    if (products.length === 0) {
      return NextResponse.json({ success: true, data: { synced: 0 } });
    }

    // ── Bulk index into Elasticsearch ────────────────────────────────────────
    const operations = products.flatMap((product) => [
      { index: { _index: PRODUCT_INDEX, _id: String(product.id) } },
      product,
    ]);

    const bulkResult = await esClient.bulk({ operations, refresh: true });

    if (bulkResult.errors) {
      const errored = bulkResult.items
        .filter((item) => item.index?.error)
        .map((item) => item.index?.error);
      console.error('[Sync] Bulk indexing errors:', errored);
    }

    const synced = bulkResult.items.filter(
      (item) => !item.index?.error,
    ).length;

    console.log(`[Sync] Successfully synced ${synced} / ${products.length} products.`);

    return NextResponse.json({ success: true, data: { synced } });
  } catch (error) {
    console.error('[Sync API Error]:', error);
    return NextResponse.json(
      { success: false, error: 'Sinkronisasi gagal. Pastikan Elasticsearch berjalan.' },
      { status: 500 },
    );
  }
}
