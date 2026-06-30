import { useState, useEffect, useRef, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { List } from 'react-window';
import { fetchNeoFeed, clearCache } from '../api/nasa';
import { AsteroidCard } from '../components/neo/AsteroidCard';
import { TableSkeleton } from '../components/ui/Skeleton';
import { ErrorState } from '../components/ui/ErrorState';
import { EmptyState } from '../components/ui/EmptyState';
import { ApiKeyBanner } from '../components/ui/ApiKeyBanner';

const ITEM_HEIGHT = 200;

function Row({ index, style, items }) {
  const asteroid = items[index];
  return (
    <div style={style} className="px-0.5">
      <AsteroidCard asteroid={asteroid} />
    </div>
  );
}

export function NeoPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [asteroids, setAsteroids] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const today = new Date();
  const sevenDaysAgo = new Date(today);
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const filters = {
    start_date: searchParams.get('start_date') || sevenDaysAgo.toISOString().split('T')[0],
    end_date: searchParams.get('end_date') || today.toISOString().split('T')[0],
    min_diameter: searchParams.get('min_diameter') || '',
    max_diameter: searchParams.get('max_diameter') || '',
    hazardous_only: searchParams.get('hazardous_only') || '',
  };

  const updateFilters = (newFilters) => {
    const params = new URLSearchParams();
    Object.entries(newFilters).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
    setSearchParams(params, { replace: true });
  };

  const filtered = asteroids.filter((a) => {
    const diam = a.estimated_diameter?.kilometers;
    const avgDiam = diam ? (diam.estimated_diameter_min + diam.estimated_diameter_max) / 2 : 0;
    if (filters.min_diameter && avgDiam < parseFloat(filters.min_diameter)) return false;
    if (filters.max_diameter && avgDiam > parseFloat(filters.max_diameter)) return false;
    if (filters.hazardous_only === 'true' && !a.is_potentially_hazardous_asteroid) return false;
    return true;
  }).sort((a, b) => {
    const da = a.estimated_diameter?.kilometers;
    const db = b.estimated_diameter?.kilometers;
    const aa = da ? (da.estimated_diameter_min + da.estimated_diameter_max) / 2 : 0;
    const bb = db ? (db.estimated_diameter_min + db.estimated_diameter_max) / 2 : 0;
    return bb - aa;
  });

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchNeoFeed({ startDate: filters.start_date, endDate: filters.end_date });
      const all = [];
      Object.values(data.near_earth_objects || {}).forEach((day) => {
        day.forEach((item) => all.push(item));
      });
      setAsteroids(all);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters.start_date, filters.end_date]);

  useEffect(() => { load(); }, [load]);

  const containerRef = useRef(null);
  const [listHeight, setListHeight] = useState(600);
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setListHeight(Math.max(200, entry.contentRect.height));
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="flex flex-col min-h-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-2">
        <div>
          <h1 className="text-3xl font-bold">Near-Earth Objects</h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
            Asteroids and other NEOs tracked by NASA
          </p>
        </div>
        {!loading && !error && (
          <div className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
            {filtered.length} of {asteroids.length} objects shown
          </div>
        )}
      </div>

      <div className="rounded-xl p-4 mb-6 flex flex-wrap items-end gap-4" style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>Start Date</label>
          <input
            type="date"
            value={filters.start_date}
            onChange={(e) => updateFilters({ ...filters, start_date: e.target.value })}
            className="px-3 py-2 rounded-lg text-sm bg-[var(--color-bg)]"
            style={{ border: '1px solid var(--color-border)', color: 'var(--color-text)' }}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>End Date</label>
          <input
            type="date"
            value={filters.end_date}
            onChange={(e) => updateFilters({ ...filters, end_date: e.target.value })}
            className="px-3 py-2 rounded-lg text-sm bg-[var(--color-bg)]"
            style={{ border: '1px solid var(--color-border)', color: 'var(--color-text)' }}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>Min Ø (km)</label>
          <input
            type="number"
            min="0"
            step="0.01"
            placeholder="0"
            value={filters.min_diameter}
            onChange={(e) => updateFilters({ ...filters, min_diameter: e.target.value })}
            className="px-3 py-2 rounded-lg text-sm bg-[var(--color-bg)] w-28"
            style={{ border: '1px solid var(--color-border)', color: 'var(--color-text)' }}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>Max Ø (km)</label>
          <input
            type="number"
            min="0"
            step="0.01"
            placeholder="100"
            value={filters.max_diameter}
            onChange={(e) => updateFilters({ ...filters, max_diameter: e.target.value })}
            className="px-3 py-2 rounded-lg text-sm bg-[var(--color-bg)] w-28"
            style={{ border: '1px solid var(--color-border)', color: 'var(--color-text)' }}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>&nbsp;</label>
          <label className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm bg-[var(--color-bg)] cursor-pointer" style={{ border: '1px solid var(--color-border)' }}>
            <input
              type="checkbox"
              checked={filters.hazardous_only === 'true'}
              onChange={(e) => updateFilters({ ...filters, hazardous_only: e.target.checked ? 'true' : '' })}
              className="rounded"
            />
            Hazardous only
          </label>
        </div>
        {(filters.min_diameter || filters.max_diameter || filters.hazardous_only) && (
          <button
            onClick={() => updateFilters({ start_date: filters.start_date, end_date: filters.end_date, min_diameter: '', max_diameter: '', hazardous_only: '' })}
            className="px-3 py-2 rounded-lg text-sm font-medium text-white transition-colors"
            style={{ backgroundColor: 'var(--color-text-secondary)' }}
          >
            Clear Filters
          </button>
        )}
      </div>

      <ApiKeyBanner />

      {loading && <TableSkeleton rows={8} />}
      {error && <ErrorState message={error} onRetry={() => { clearCache(); load(); }} />}
      {!loading && !error && filtered.length === 0 && (
        <EmptyState
          title="No objects found"
          message="No near-Earth objects match your filters. Try expanding the date range or clearing size limits."
        />
      )}
      {!loading && !error && filtered.length > 0 && (
        <div ref={containerRef} className="flex-1 min-h-0" style={{ height: 'calc(100vh - 350px)' }}>
          <List
            rowComponent={Row}
            rowProps={{ items: filtered }}
            rowCount={filtered.length}
            rowHeight={ITEM_HEIGHT}
            overscanCount={5}
            style={{ height: listHeight }}
          />
        </div>
      )}
    </div>
  );
}
