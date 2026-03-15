import { Client } from '@elastic/elasticsearch';

// ─── Globals ──────────────────────────────────────────────────────────────────
// Prevent multiple client instances during Next.js hot-reload in development.
declare global {
  // eslint-disable-next-line no-var
  var esClient: Client | undefined;
}

// ─── Client ───────────────────────────────────────────────────────────────────
const client: Client =
  globalThis.esClient ??
  new Client({
    node: process.env.ELASTICSEARCH_URL ?? 'http://localhost:9200',
    auth:
      process.env.ELASTICSEARCH_USERNAME && process.env.ELASTICSEARCH_PASSWORD
        ? {
            username: process.env.ELASTICSEARCH_USERNAME,
            password: process.env.ELASTICSEARCH_PASSWORD,
          }
        : undefined,
    requestTimeout: 10_000,
    maxRetries: 3,
    sniffOnStart: false,
  });

if (process.env.NODE_ENV !== 'production') {
  globalThis.esClient = client;
}

export { client as esClient };

// ─── Constants ────────────────────────────────────────────────────────────────
export const PRODUCT_INDEX = 'products' as const;

/**
 * Elasticsearch index mapping for the products index.
 * - name / category use `text` + `keyword` sub-field for both FTS and aggregation
 * - price / stock are numeric for range queries
 */
export const PRODUCT_MAPPING = {
  mappings: {
    properties: {
      id: { type: 'integer' as const },
      name: {
        type: 'text' as const,
        analyzer: 'standard',
        fields: {
          keyword: { type: 'keyword' as const, ignore_above: 256 },
        },
      },
      category: {
        type: 'text' as const,
        analyzer: 'standard',
        fields: {
          keyword: { type: 'keyword' as const, ignore_above: 128 },
        },
      },
      description: {
        type: 'text' as const,
        analyzer: 'standard',
      },
      price: { type: 'float' as const },
      stock: { type: 'integer' as const },
      created_at: { type: 'date' as const },
    },
  },
};
