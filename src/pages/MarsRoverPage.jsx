import { useState, useEffect, useRef, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Grid } from 'react-window';
import { fetchRoverPhotos, clearCache } from '../api/nasa';
import { RoverFilters } from '../components/rover/RoverFilters';
import { RoverPhotoCard } from '../components/rover/RoverPhotoCard';
import { ErrorState } from '../components/ui/ErrorState';
import { EmptyState } from '../components/ui/EmptyState';
import { ApiKeyBanner } from '../components/ui/ApiKeyBanner';

const COL_WIDTH = 280;
const ROW_HEIGHT = 280;
const GAP = 16;
const OVERSCAN_ROWS = 3;

function useContainerWidth() {
  const ref = useRef(null);
  const [width, setWidth] = useState(800);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setWidth(entry.contentRect.width);
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return { ref, width };
}

function Cell({ columnIndex, rowIndex, style, photos, columnCount }) {
  const index = rowIndex * columnCount + columnIndex;
  if (index >= photos.length) return null;
  const photo = photos[index];
  return (
    <div style={{ ...style, padding: GAP / 2 }}>
      <RoverPhotoCard photo={photo} style={{ width: '100%', height: '100%' }} />
    </div>
  );
}

export function MarsRoverPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [hasMore, setHasMore] = useState(true);
  const currentPageRef = useRef(1);
  const abortRef = useRef(null);

  const filters = {
    rover: searchParams.get('rover') || 'curiosity',
    sol: searchParams.get('sol') || '',
    camera: searchParams.get('camera') || '',
    earth_date: searchParams.get('earth_date') || '',
    page: searchParams.get('page') || '1',
  };

  const updateFilters = (newFilters) => {
    const params = new URLSearchParams();
    Object.entries(newFilters).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
    setSearchParams(params, { replace: true });
  };

  const { ref: containerRef, width } = useContainerWidth();
  const columnCount = Math.max(1, Math.floor((width + GAP) / (COL_WIDTH + GAP)));
  const rowCount = Math.ceil(photos.length / columnCount);

  const loadPhotos = useCallback(async (pageNum, append = false) => {
    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    if (append) setLoadingMore(true);
    else setLoading(true);
    setError(null);

    try {
      const params = { rover: filters.rover, page: pageNum };
      if (filters.sol) params.sol = filters.sol;
      if (filters.earth_date) params.earth_date = filters.earth_date;
      if (filters.camera) params.camera = filters.camera;

      const data = await fetchRoverPhotos(params);
      if (controller.signal.aborted) return;

      const newPhotos = data.photos || [];
      if (append) {
        setPhotos((prev) => [...prev, ...newPhotos]);
      } else {
        setPhotos(newPhotos);
      }
      setHasMore(newPhotos.length > 0);
      currentPageRef.current = pageNum;
    } catch (err) {
      if (err.name === 'AbortError') return;
      setError(err.message);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [filters.rover, filters.sol, filters.earth_date, filters.camera]);

  useEffect(() => {
    setPhotos([]);
    setHasMore(true);
    loadPhotos(1);
  }, [loadPhotos]);

  const handleCellsRendered = useCallback((visibleCells) => {
    if (loading || loadingMore || !hasMore) return;
    if (visibleCells.rowStopIndex >= rowCount - 3) {
      const nextPage = currentPageRef.current + 1;
      loadPhotos(nextPage, true);
    }
  }, [loading, loadingMore, hasMore, rowCount, loadPhotos]);

  const gridHeight = Math.min(window.innerHeight - 300, rowCount * (ROW_HEIGHT + GAP));

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-2">
        <div>
          <h1 className="text-3xl font-bold">Mars Rover Photos</h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
            Browse photos from Curiosity, Opportunity, Spirit, and Perseverance
          </p>
        </div>
        {!loading && !error && (
          <div className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
            {photos.length} photos loaded
          </div>
        )}
      </div>

      <RoverFilters filters={filters} onChange={updateFilters} />

      <ApiKeyBanner />

      {loading && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {Array.from({ length: 12 }, (_, i) => (
            <div key={i} className="aspect-square rounded-xl bg-[var(--color-surface)] animate-pulse" style={{ border: '1px solid var(--color-border)' }} />
          ))}
        </div>
      )}

      {error && <ErrorState message={error} onRetry={() => { clearCache(); loadPhotos(currentPageRef.current); }} />}

      {!loading && !error && photos.length === 0 && (
        <EmptyState
          title="No photos found"
          message="Try different filters — not all rover/camera/date combinations have data."
        />
      )}

      {!loading && !error && photos.length > 0 && (
        <div ref={containerRef}>
          <Grid
            cellComponent={Cell}
            cellProps={{ photos, columnCount }}
            columnCount={columnCount}
            columnWidth={COL_WIDTH}
            rowCount={rowCount}
            rowHeight={ROW_HEIGHT + GAP}
            overscanCount={OVERSCAN_ROWS}
            onCellsRendered={handleCellsRendered}
            style={{ height: Math.max(300, gridHeight), width }}
          />
          {loadingMore && (
            <div className="flex items-center justify-center py-6">
              <div className="flex items-center gap-2 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Loading more photos...
              </div>
            </div>
          )}
          {!hasMore && !loadingMore && (
            <p className="text-center py-6 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
              All photos loaded
            </p>
          )}
        </div>
      )}
    </div>
  );
}
