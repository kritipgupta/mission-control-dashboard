import { FavoritesPanel } from '../components/favorites/FavoritesPanel';

export function FavoritesPage() {
  return (
    <div>
      <div className="flex items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold">Favorite Collections</h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
            Your curated collection of space discoveries
          </p>
        </div>
      </div>
      <FavoritesPanel />
    </div>
  );
}
