import { useState, useEffect, useCallback } from 'react';
import { fetchApod, clearCache } from '../api/nasa';
import { CardSkeleton } from '../components/ui/Skeleton';
import { ErrorState } from '../components/ui/ErrorState';
import { EmptyState } from '../components/ui/EmptyState';
import { ApiKeyBanner } from '../components/ui/ApiKeyBanner';
import { useFavoritesStore } from '../store/favoritesStore';

function ApodCard({ entry }) {
  const { isFavorite, addFavorite, removeFavorite } = useFavoritesStore();
  const fav = isFavorite(`apod-${entry.date}`);
  const [expanded, setExpanded] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgError, setImgError] = useState(false);

  return (
    <article className="rounded-xl overflow-hidden transition-all hover:shadow-md" style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
      <div className="relative aspect-[16/9] overflow-hidden bg-gray-200 dark:bg-gray-800">
        {!imgLoaded && !imgError && (
          <div className="absolute inset-0 bg-gray-300 dark:bg-gray-700 animate-pulse" />
        )}
        {imgError ? (
          <div className="w-full h-full flex items-center justify-center text-sm" style={{ color: 'var(--color-text-secondary)' }}>
            Image unavailable
          </div>
        ) : entry.media_type === 'video' ? (
          <iframe
            src={entry.url}
            className="w-full h-full"
            allowFullScreen
            title={entry.title}
            onLoad={() => setImgLoaded(true)}
          />
        ) : (
          <img
            src={entry.hdurl || entry.url}
            alt={entry.title}
            className="w-full h-full object-cover"
            onLoad={() => setImgLoaded(true)}
            onError={() => setImgError(true)}
            loading="lazy"
          />
        )}
        <button
          onClick={() => fav ? removeFavorite(`apod-${entry.date}`) : addFavorite({
            id: `apod-${entry.date}`,
            type: 'apod',
            title: entry.title,
            image: entry.hdurl || entry.url,
            sub: entry.date,
          })}
          className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/50 flex items-center justify-center transition-colors hover:bg-black/70"
          aria-label={fav ? 'Remove from favorites' : 'Add to favorites'}
        >
          <svg className={`w-5 h-5 ${fav ? 'text-yellow-400' : 'text-white'}`} fill={fav ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
          </svg>
        </button>
      </div>
      <div className="p-5">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xs font-medium px-2 py-0.5 rounded-full" style={{ backgroundColor: 'var(--color-primary)', color: 'white' }}>
            {entry.date}
          </span>
          {entry.copyright && (
            <span className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
              &copy; {entry.copyright}
            </span>
          )}
        </div>
        <h2 className="font-semibold text-lg mb-2 line-clamp-2">{entry.title}</h2>
        <p className="text-sm leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
          {expanded ? entry.explanation : `${entry.explanation?.slice(0, 200)}...`}
        </p>
        {entry.explanation?.length > 200 && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="text-sm font-medium mt-2 transition-colors"
            style={{ color: 'var(--color-primary)' }}
          >
            {expanded ? 'Show less' : 'Read more'}
          </button>
        )}
      </div>
    </article>
  );
}

export function ApodPage() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [count, setCount] = useState(10);

  const load = useCallback(async (c) => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchApod({ count: c });
      setEntries(Array.isArray(data) ? data : [data]);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(count); }, [count, load]);

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold">Astronomy Picture of the Day</h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
            Discover the cosmos, one day at a time
          </p>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>Entries:</label>
          <select
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
            className="px-3 py-2 rounded-lg text-sm bg-[var(--color-bg)]"
            style={{ border: '1px solid var(--color-border)', color: 'var(--color-text)' }}
          >
            {[5, 10, 15, 20, 30].map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
        </div>
      </div>

      <ApiKeyBanner />

      {loading && <CardSkeleton count={count} />}
      {error && <ErrorState message={error} onRetry={() => { clearCache(); load(count); }} />}
      {!loading && !error && entries.length === 0 && (
        <EmptyState title="No APOD entries" message="No astronomy pictures were returned. Try again later." />
      )}
      {!loading && !error && entries.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {entries.map((entry) => (
            <ApodCard key={entry.date} entry={entry} />
          ))}
        </div>
      )}
    </div>
  );
}
