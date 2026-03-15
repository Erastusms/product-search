'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Logo from './Logo';
import SearchBar from './SearchBar';
import SearchResults from './SearchResults';
import SyncPanel from './SyncPanel';
import type { SearchResult } from '@/types/product';

type View = 'home' | 'results';

const DEBOUNCE_MS = 350;

export default function SearchPageClient() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // ── Derive state from URL ────────────────────────────────────────────────
  const urlQuery = searchParams.get('q') ?? '';
  const urlPage = parseInt(searchParams.get('page') ?? '1', 10);

  const [view, setView] = useState<View>(urlQuery ? 'results' : 'home');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SearchResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [currentQuery, setCurrentQuery] = useState(urlQuery);

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── Fetch results ────────────────────────────────────────────────────────
  const fetchResults = useCallback(async (query: string, page: number) => {
    if (!query.trim()) {
      setResult(null);
      setView('home');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({ q: query, page: String(page), size: '10' });
      const res = await fetch(`/api/search?${params.toString()}`);
      const json = await res.json();

      if (!res.ok || !json.success) {
        throw new Error(json.error ?? 'Pencarian gagal.');
      }

      setResult(json.data as SearchResult);
      setView('results');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan.');
      setView('results');
    } finally {
      setLoading(false);
    }
  }, []);

  // ── Update URL when searching ────────────────────────────────────────────
  const pushSearchUrl = useCallback(
    (query: string, page: number) => {
      if (!query.trim()) {
        router.push('/');
        return;
      }
      const params = new URLSearchParams({ q: query });
      if (page > 1) params.set('page', String(page));
      router.push(`/?${params.toString()}`, { scroll: false });
    },
    [router],
  );

  // ── Handle search from SearchBar ─────────────────────────────────────────
  const handleSearch = useCallback(
    (query: string) => {
      setCurrentQuery(query);

      if (debounceRef.current) clearTimeout(debounceRef.current);

      if (!query.trim()) {
        setView('home');
        setResult(null);
        router.push('/');
        return;
      }

      debounceRef.current = setTimeout(() => {
        pushSearchUrl(query, 1);
      }, DEBOUNCE_MS);
    },
    [pushSearchUrl, router],
  );

  // ── Handle page change ───────────────────────────────────────────────────
  const handlePageChange = useCallback(
    (page: number) => {
      pushSearchUrl(currentQuery, page);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [currentQuery, pushSearchUrl],
  );

  // ── Sync with URL changes (browser back/forward) ─────────────────────────
  useEffect(() => {
    setCurrentQuery(urlQuery);
    if (urlQuery) {
      fetchResults(urlQuery, urlPage);
    } else {
      setView('home');
      setResult(null);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlQuery, urlPage]);

  // ── Cleanup ──────────────────────────────────────────────────────────────
  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  // ─────────────────────────────────────────────────────────────────────────
  // HOME view
  // ─────────────────────────────────────────────────────────────────────────
  if (view === 'home') {
    return (
      <main className="min-h-screen flex flex-col items-center pt-[22vh] px-4">
        {/* Logo */}
        <div className="mb-8">
          <Logo size="lg" />
        </div>

        {/* Search bar */}
        <div className="w-full max-w-[584px]">
          <SearchBar
            defaultValue={currentQuery}
            loading={loading}
            onSearch={handleSearch}
          />
        </div>

        {/* Sync panel */}
        <div className="mt-12 opacity-70 hover:opacity-100 transition-opacity">
          <SyncPanel />
        </div>

        {/* Footer */}
        <footer className="fixed bottom-0 left-0 right-0 bg-[#f2f2f2] border-t border-google-border">
          <div className="max-w-5xl mx-auto px-8 py-3 flex items-center justify-between text-xs text-google-text-secondary">
            <span>Indonesia</span>
            <div className="flex gap-6">
              <span>Ditenagai Elasticsearch + MySQL</span>
              <span>Next.js 15</span>
            </div>
          </div>
        </footer>
      </main>
    );
  }

  // ─────────────────────────────────────────────────────────────────────────
  // RESULTS view
  // ─────────────────────────────────────────────────────────────────────────
  return (
    <main className="min-h-screen">
      {/* Header */}
      <header className="border-b border-google-border sticky top-0 bg-white z-10">
        <div className="flex items-center gap-4 px-6 py-3 max-w-5xl">
          {/* Mini logo */}
          <button
            onClick={() => {
              setView('home');
              setResult(null);
              router.push('/');
            }}
            className="flex-shrink-0 hover:opacity-80 transition-opacity"
            aria-label="Kembali ke halaman utama"
          >
            <Logo size="sm" />
          </button>

          {/* Compact search bar */}
          <div className="flex-1 max-w-[584px]">
            <SearchBar
              defaultValue={currentQuery}
              loading={loading}
              onSearch={handleSearch}
              compact
            />
          </div>
        </div>

        {/* Tab bar (cosmetic, mirrors Google's look) */}
        <div className="flex items-center gap-6 px-6 ml-[136px] max-w-5xl">
          {['Semua', 'Produk', 'Kategori'].map((tab, i) => (
            <button
              key={tab}
              className={`
                text-xs pb-2.5 border-b-2 transition-colors
                ${i === 0
                  ? 'border-google-blue text-google-blue font-medium'
                  : 'border-transparent text-google-text-secondary hover:text-google-text'
                }
              `}
            >
              {tab}
            </button>
          ))}
        </div>
      </header>

      {/* Body */}
      <div className="max-w-[660px] ml-[180px] pr-4 pb-16">
        {/* Error state */}
        {error && (
          <div className="pt-8 text-sm text-[#ea4335]">
            ⚠ {error}
          </div>
        )}

        {/* Loading skeleton */}
        {loading && (
          <div className="pt-6 space-y-6 animate-pulse">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="space-y-2 py-4 border-b border-gray-100">
                <div className="h-3 w-20 bg-gray-100 rounded-full" />
                <div className="h-5 w-64 bg-gray-200 rounded" />
                <div className="h-3 w-full max-w-md bg-gray-100 rounded" />
                <div className="h-3 w-3/4 bg-gray-100 rounded" />
                <div className="flex gap-4 pt-1">
                  <div className="h-3 w-24 bg-gray-100 rounded" />
                  <div className="h-3 w-20 bg-gray-100 rounded" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Results */}
        {!loading && result && (
          <SearchResults result={result} onPageChange={handlePageChange} />
        )}
      </div>
    </main>
  );
}
