import { Suspense } from 'react';
import SearchPageClient from '@/components/SearchPageClient';

/**
 * Home page.
 *
 * We wrap the client component in `Suspense` because it reads `useSearchParams()`
 * which requires a Suspense boundary in Next.js App Router.
 */
export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <div className="flex gap-1">
              {['P', 'r', 'o', 'd', 'u', 'c', 't'].map((char, i) => (
                <span
                  key={i}
                  className="text-4xl font-display font-extrabold"
                  style={{
                    color: [
                      '#4285f4',
                      '#ea4335',
                      '#fbbc05',
                      '#4285f4',
                      '#34a853',
                      '#ea4335',
                      '#4285f4',
                    ][i % 7],
                    animationDelay: `${i * 0.1}s`,
                  }}
                >
                  {char}
                </span>
              ))}
            </div>
            <div className="w-8 h-8 border-4 border-google-blue border-t-transparent rounded-full animate-spin" />
          </div>
        </div>
      }
    >
      <SearchPageClient />
    </Suspense>
  );
}
