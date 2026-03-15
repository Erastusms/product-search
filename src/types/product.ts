// ─── Product ──────────────────────────────────────────────────────────────────

export interface Product {
  id: number;
  name: string;
  category: string;
  description: string;
  price: number;
  stock: number;
  created_at: string;
}

/**
 * ProductDocument extends Product with Elasticsearch-specific fields
 * returned after a search operation.
 */
export interface ProductDocument extends Product {
  _score?: number;
  _highlight?: {
    name?: string[];
    category?: string[];
    description?: string[];
  };
}

// ─── API Response Shapes ──────────────────────────────────────────────────────

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface SearchResult {
  products: ProductDocument[];
  total: number;
  query: string;
  /** Time Elasticsearch took (milliseconds) */
  took: number;
  page: number;
  size: number;
}

export type SearchApiResponse = ApiResponse<SearchResult>;

export type ProductsApiResponse = ApiResponse<{
  products: Product[];
  total: number;
}>;

export type SyncApiResponse = ApiResponse<{
  synced: number;
}>;
