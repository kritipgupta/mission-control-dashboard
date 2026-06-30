import { useFavoritesStore } from '../../store/favoritesStore';

function formatKm(km) {
  if (!km) return 'N/A';
  return Number(km).toLocaleString(undefined, { maximumFractionDigits: 2 });
}

export function AsteroidCard({ asteroid }) {
  const { isFavorite, addFavorite, removeFavorite } = useFavoritesStore();
  const fav = isFavorite(`neo-${asteroid.id}`);
  const diameter = asteroid.estimated_diameter?.kilometers;
  const avgDiameter = diameter ? (diameter.estimated_diameter_min + diameter.estimated_diameter_max) / 2 : 0;
  const approach = asteroid.close_approach_data?.[0];

  return (
    <div
      className="rounded-xl p-4 transition-all hover:shadow-md"
      style={{
        backgroundColor: 'var(--color-surface)',
        border: asteroid.is_potentially_hazardous_asteroid
          ? '1px solid #ef4444'
          : '1px solid var(--color-border)',
      }}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-sm truncate">{asteroid.name}</h3>
            {asteroid.is_potentially_hazardous_asteroid && (
              <span className="shrink-0 px-2 py-0.5 text-xs font-medium rounded-full bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400">
                Hazardous
              </span>
            )}
          </div>
          <p className="text-xs mt-0.5" style={{ color: 'var(--color-text-secondary)' }}>
            Mag: {asteroid.absolute_magnitude_h?.toFixed(1)} &middot; Ø {formatKm(avgDiameter)} km
          </p>
        </div>
        <button
          onClick={() =>
            fav
              ? removeFavorite(`neo-${asteroid.id}`)
              : addFavorite({
                  id: `neo-${asteroid.id}`,
                  type: 'neo',
                  title: asteroid.name,
                  image: null,
                  sub: `Ø ${formatKm(avgDiameter)} km • Mag ${asteroid.absolute_magnitude_h?.toFixed(1)}`,
                })
          }
          className="shrink-0 w-8 h-8 rounded-lg flex items-center justify-center transition-colors hover:bg-black/10 dark:hover:bg-white/10"
          aria-label={fav ? 'Remove from favorites' : 'Add to favorites'}
        >
          <svg className={`w-4 h-4 ${fav ? 'text-yellow-400' : 'text-[var(--color-text-secondary)]'}`} fill={fav ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
          </svg>
        </button>
      </div>

      {approach && (
        <div className="grid grid-cols-2 gap-2 text-xs" style={{ color: 'var(--color-text-secondary)' }}>
          <div>
            <span className="block font-medium">Close Approach</span>
            <span>{approach.close_approach_date}</span>
          </div>
          <div>
            <span className="block font-medium">Velocity</span>
            <span>{Number(approach.relative_velocity?.kilometers_per_hour || 0).toLocaleString()} km/h</span>
          </div>
          <div>
            <span className="block font-medium">Miss Distance</span>
            <span>{formatKm(approach.miss_distance?.kilometers)} km</span>
          </div>
          <div>
            <span className="block font-medium">Orbiting</span>
            <span className="capitalize">{approach.orbiting_body}</span>
          </div>
        </div>
      )}

      <a
        href={asteroid.nasa_jpl_url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-block mt-3 text-xs font-medium transition-colors"
        style={{ color: 'var(--color-primary)' }}
      >
        View on JPL →
      </a>
    </div>
  );
}
