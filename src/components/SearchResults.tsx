import { ChevronLeft, ChevronRight } from 'lucide-react';
import ProductCard from './ProductCard';
import type { SearchResult } from '@/types/product';

interface SearchResultsProps {
  result: SearchResult;
  onPageChange: (page: number) => void;
}

export default function SearchResults({ result, onPageChange }: SearchResultsProps) {
  const { products, total, query, took, page, size } = result;
  const totalPages = Math.ceil(total / size);
  const from = (page - 1) * size + 1;
  const to = Math.min(page * size, total);

  if (products.length === 0) {
    return (
      <div className="pt-8">
        {/* Stats */}
        <p className="text-sm text-google-text-secondary mb-6">
          Tidak ada hasil untuk{' '}
          <span className="font-medium text-google-text">&ldquo;{query}&rdquo;</span>
        </p>

        {/* Suggestions */}
        <div className="space-y-2">
          <p className="text-sm font-medium text-google-text">Saran:</p>
          <ul className="text-sm text-google-text-secondary space-y-1 list-disc list-inside">
            <li>Pastikan semua kata sudah dieja dengan benar.</li>
            <li>Coba kata kunci yang berbeda atau lebih umum.</li>
            <li>Coba lebih sedikit kata kunci.</li>
          </ul>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-4">
      {/* Stats bar */}
      <p className="text-xs text-google-text-secondary mb-1">
        Sekitar <strong className="font-medium text-google-text">{total.toLocaleString('id-ID')}</strong>{' '}
        hasil untuk{' '}
        <strong className="font-medium text-google-text">&ldquo;{query}&rdquo;</strong>{' '}
        ({took} md) — menampilkan {from}–{to}
      </p>

      {/* Results list */}
      <div>
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <Pagination
          page={page}
          totalPages={totalPages}
          onPageChange={onPageChange}
        />
      )}
    </div>
  );
}

// ─── Pagination ───────────────────────────────────────────────────────────────
interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

function Pagination({ page, totalPages, onPageChange }: PaginationProps) {
  const maxVisible = 7;
  const pages: (number | '...')[] = [];

  if (totalPages <= maxVisible) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else {
    pages.push(1);
    if (page > 3) pages.push('...');
    for (
      let i = Math.max(2, page - 1);
      i <= Math.min(totalPages - 1, page + 1);
      i++
    ) {
      pages.push(i);
    }
    if (page < totalPages - 2) pages.push('...');
    pages.push(totalPages);
  }

  return (
    <nav
      aria-label="Navigasi halaman"
      className="flex items-center justify-center gap-1 py-8"
    >
      <button
        onClick={() => onPageChange(page - 1)}
        disabled={page === 1}
        aria-label="Halaman sebelumnya"
        className="p-2 rounded-full hover:bg-google-bg-hover disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
      >
        <ChevronLeft size={20} className="text-google-blue" />
      </button>

      {pages.map((p, i) =>
        p === '...' ? (
          <span key={`ellipsis-${i}`} className="px-2 text-google-text-secondary">
            …
          </span>
        ) : (
          <button
            key={p}
            onClick={() => onPageChange(p as number)}
            aria-current={p === page ? 'page' : undefined}
            className={`
              w-10 h-10 rounded-full text-sm font-medium transition-colors
              ${
                p === page
                  ? 'bg-google-blue text-white'
                  : 'text-google-blue hover:bg-blue-50'
              }
            `}
          >
            {p}
          </button>
        ),
      )}

      <button
        onClick={() => onPageChange(page + 1)}
        disabled={page === totalPages}
        aria-label="Halaman berikutnya"
        className="p-2 rounded-full hover:bg-google-bg-hover disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
      >
        <ChevronRight size={20} className="text-google-blue" />
      </button>
    </nav>
  );
}
