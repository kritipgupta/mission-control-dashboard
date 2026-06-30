import { useFavoritesStore } from '../../store/favoritesStore';
import { useState } from 'react';

export function FavoritesPanel() {
  const { favorites, removeFavorite, reorderFavorites } = useFavoritesStore();
  const [dragIndex, setDragIndex] = useState(null);

  if (favorites.length === 0) {
    return (
      <div className="text-center py-16" style={{ color: 'var(--color-text-secondary)' }}>
        <p className="text-lg mb-2">No favorites yet</p>
        <p className="text-sm">Drag photos or click the star icon to add items</p>
      </div>
    );
  }

  const handleDragStart = (index) => {
    setDragIndex(index);
  };

  const handleDragOver = (e, index) => {
    e.preventDefault();
    if (dragIndex === null || dragIndex === index) return;
    reorderFavorites(dragIndex, index);
    setDragIndex(index);
  };

  const handleDragEnd = () => {
    setDragIndex(null);
  };

  return (
    <div className="space-y-3">
      <p className="text-sm mb-4" style={{ color: 'var(--color-text-secondary)' }}>
        Drag to reorder your favorite collection
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {favorites.map((item, index) => (
          <div
            key={`${item.id}-${index}`}
            draggable
            onDragStart={() => handleDragStart(index)}
            onDragOver={(e) => handleDragOver(e, index)}
            onDragEnd={handleDragEnd}
            className="relative rounded-xl overflow-hidden group cursor-grab active:cursor-grabbing transition-shadow"
            style={{
              backgroundColor: 'var(--color-surface)',
              border: '1px solid var(--color-border)',
              opacity: dragIndex === index ? 0.5 : 1,
            }}
          >
            {item.image ? (
              <div className="aspect-[16/9] overflow-hidden">
                <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
              </div>
            ) : (
              <div className="aspect-[16/9] flex items-center justify-center" style={{ backgroundColor: 'var(--color-bg)' }}>
                <svg className="w-12 h-12" style={{ color: 'var(--color-text-secondary)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </div>
            )}
            <div className="p-3">
              <h3 className="font-medium text-sm truncate">{item.title}</h3>
              {item.sub && <p className="text-xs mt-0.5 truncate" style={{ color: 'var(--color-text-secondary)' }}>{item.sub}</p>}
              <p className="text-xs mt-1" style={{ color: 'var(--color-text-secondary)' }}>
                Added {new Date(item.favoriteDate).toLocaleDateString()}
              </p>
            </div>
            <button
              onClick={() => removeFavorite(item.id)}
              className="absolute top-2 right-2 w-8 h-8 rounded-full bg-red-500/80 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
              aria-label="Remove from favorites"
            >
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
