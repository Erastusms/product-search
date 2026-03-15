import type { ProductDocument } from '@/types/product';

// ─── Category color map ───────────────────────────────────────────────────────
const CATEGORY_COLORS: Record<string, string> = {
  sabun: 'bg-blue-100 text-blue-700',
  parfum: 'bg-purple-100 text-purple-700',
  sampo: 'bg-cyan-100 text-cyan-700',
  losion: 'bg-green-100 text-green-700',
  lipstik: 'bg-rose-100 text-rose-700',
  maskara: 'bg-gray-100 text-gray-700',
  foundation: 'bg-amber-100 text-amber-700',
  pelembab: 'bg-emerald-100 text-emerald-700',
  toner: 'bg-teal-100 text-teal-700',
  serum: 'bg-violet-100 text-violet-700',
  bedak: 'bg-pink-100 text-pink-700',
  conditioner: 'bg-indigo-100 text-indigo-700',
  'pembersih wajah': 'bg-sky-100 text-sky-700',
  sunscreen: 'bg-orange-100 text-orange-700',
  deodorant: 'bg-lime-100 text-lime-700',
};

function getCategoryColor(category: string): string {
  const key = category.toLowerCase();
  return CATEGORY_COLORS[key] ?? 'bg-gray-100 text-gray-700';
}

function formatPrice(price: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
}

interface ProductCardProps {
  product: ProductDocument;
}

export default function ProductCard({ product }: ProductCardProps) {
  const displayName =
    product._highlight?.name?.[0] ?? product.name;
  const displayCategory =
    product._highlight?.category?.[0] ?? product.category;
  const displayDescription =
    product._highlight?.description?.[0] ?? product.description;

  return (
    <article className="py-5 border-b border-gray-100 last:border-0 group">
      {/* Category breadcrumb — Google's green URL line */}
      <div className="flex items-center gap-2 mb-1">
        <span
          className={`
            inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium
            ${getCategoryColor(product.category)}
          `}
        >
          <span
            dangerouslySetInnerHTML={{ __html: displayCategory }}
          />
        </span>
        <span className="text-xs text-google-text-secondary">
          ID #{product.id}
        </span>
        {product._score !== undefined && (
          <span
            className="text-xs text-google-text-secondary ml-auto"
            title="Elasticsearch relevance score"
          >
            skor: {product._score.toFixed(2)}
          </span>
        )}
      </div>

      {/* Product name — Google's blue link title */}
      <h3
        className="text-xl text-[#1a0dab] group-hover:underline cursor-default font-medium leading-snug mb-1"
        dangerouslySetInnerHTML={{ __html: displayName }}
      />

      {/* Description */}
      <p
        className="text-sm text-google-text leading-relaxed mb-2 line-clamp-2"
        dangerouslySetInnerHTML={{ __html: displayDescription }}
      />

      {/* Meta row */}
      <div className="flex items-center gap-4 text-sm">
        <span className="font-semibold text-google-text">
          {formatPrice(product.price)}
        </span>
        <span
          className={`text-xs ${product.stock > 0 ? 'text-[#34a853]' : 'text-[#ea4335]'}`}
        >
          {product.stock > 0
            ? `Stok tersedia: ${product.stock}`
            : 'Stok habis'}
        </span>
      </div>
    </article>
  );
}
