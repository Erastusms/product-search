import { NextRequest, NextResponse } from 'next/server';
import { esClient, PRODUCT_INDEX } from '@/lib/elasticsearch';
import type { SearchApiResponse, ProductDocument } from '@/types/product';

export const dynamic = 'force-dynamic';

/**
 * GET /api/search
 *
 * Query params:
 *   q     - search query (required, min 1 char)
 *   page  - page number, default 1
 *   size  - results per page, default 10, max 50
 */
export async function GET(
  request: NextRequest,
): Promise<NextResponse<SearchApiResponse>> {
  const { searchParams } = new URL(request.url);
  const query = (searchParams.get('q') ?? '').trim();
  const page = Math.max(1, parseInt(searchParams.get('page') ?? '1', 10));
  const size = Math.min(
    50,
    Math.max(1, parseInt(searchParams.get('size') ?? '10', 10)),
  );

  // ── Empty query → return empty result ──────────────────────────────────────
  if (!query) {
    return NextResponse.json({
      success: true,
      data: { products: [], total: 0, query: '', took: 0, page, size },
    });
  }

  try {
    const from = (page - 1) * size;

    const result = await esClient.search<ProductDocument>({
      index: PRODUCT_INDEX,
      from,
      size,
      /**
       * multi_match with best_fields and AUTO fuzziness gives Google-like
       * tolerance for typos. Boost name (^3) and category (^2) higher than
       * description so exact product names surface first.
       */
      query: {
        multi_match: {
          query,
          fields: ['name^3', 'category^2', 'description'],
          type: 'best_fields',
          fuzziness: 'AUTO',
          prefix_length: 1,
          tie_breaker: 0.3,
        },
      },
      highlight: {
        pre_tags: ['<mark class="bg-yellow-100 text-yellow-900 rounded-sm px-0.5">'],
        post_tags: ['</mark>'],
        fields: {
          name: { number_of_fragments: 0 },
          category: { number_of_fragments: 0 },
          description: { number_of_fragments: 1, fragment_size: 200 },
        },
      },
      _source: true,
    });

    const total =
      typeof result.hits.total === 'object'
        ? result.hits.total.value
        : (result.hits.total ?? 0);

    const products: ProductDocument[] = result.hits.hits.map((hit) => ({
      ...(hit._source as ProductDocument),
      _score: hit._score ?? undefined,
      _highlight: hit.highlight as ProductDocument['_highlight'],
    }));

    return NextResponse.json({
      success: true,
      data: { products, total, query, took: result.took, page, size },
    });
  } catch (error) {
    console.error('[Search API Error]:', error);
    return NextResponse.json(
      { success: false, error: 'Pencarian gagal. Silakan coba lagi.' },
      { status: 500 },
    );
  }
}
