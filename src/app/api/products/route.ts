import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/mysql';
import type { ProductsApiResponse, Product } from '@/types/product';

export const dynamic = 'force-dynamic';

/**
 * GET /api/products
 *
 * Returns a paginated list of products directly from MySQL.
 * Useful for browsing and verifying seeded data.
 *
 * Query params:
 *   page - page number, default 1
 *   size - results per page, default 20, max 100
 */
export async function GET(
  request: NextRequest,
): Promise<NextResponse<ProductsApiResponse>> {
  const { searchParams } = new URL(request.url);
  const page = Math.max(1, parseInt(searchParams.get('page') ?? '1', 10));
  const size = Math.min(
    100,
    Math.max(1, parseInt(searchParams.get('size') ?? '20', 10)),
  );
  const offset = (page - 1) * size;

  try {
    const [rows] = await pool.execute(
      'SELECT * FROM products ORDER BY id DESC LIMIT ? OFFSET ?',
      [size, offset],
    );
    const [[countRow]] = await pool.execute<any[]>(
      'SELECT COUNT(*) AS total FROM products',
    );

    return NextResponse.json({
      success: true,
      data: {
        products: rows as Product[],
        total: (countRow as { total: number }).total,
      },
    });
  } catch (error) {
    console.error('[Products API Error]:', error);
    return NextResponse.json(
      { success: false, error: 'Gagal mengambil data produk.' },
      { status: 500 },
    );
  }
}
