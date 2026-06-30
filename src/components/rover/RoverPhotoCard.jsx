import { useFavoritesStore } from '../../store/favoritesStore';
import { useState } from 'react';

export function RoverPhotoCard({ photo, style }) {
  const { isFavorite, addFavorite, removeFavorite } = useFavoritesStore();
  const fav = isFavorite(`rover-${photo.id}`);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgError, setImgError] = useState(false);

  const handleDragStart = (e) => {
    e.dataTransfer.setData('application/json', JSON.stringify({
      id: `rover-${photo.id}`,
      type: 'rover',
      title: `Photo ${photo.id} - ${photo.rover.name}`,
      image: photo.img_src,
      sub: `${photo.camera.full_name} • ${photo.earth_date}`,
    }));
    e.dataTransfer.effectAllowed = 'copy';
  };

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      className="relative rounded-xl overflow-hidden group cursor-grab active:cursor-grabbing"
      style={{
        ...style,
        backgroundColor: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
      }}
    >
      {!imgLoaded && !imgError && (
        <div className="absolute inset-0 bg-gray-300 dark:bg-gray-700 animate-pulse" />
      )}
      {imgError ? (
        <div className="w-full h-full flex items-center justify-center bg-gray-200 dark:bg-gray-800 text-xs" style={{ color: 'var(--color-text-secondary)' }}>
          Failed to load
        </div>
      ) : (
        <img
          src={photo.img_src}
          alt={`Mars ${photo.rover.name} - ${photo.camera.full_name}`}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          onLoad={() => setImgLoaded(true)}
          onError={() => setImgError(true)}
          loading="lazy"
        />
      )}
      <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
        <p className="text-white text-xs font-medium truncate">{photo.camera.full_name}</p>
        <p className="text-gray-300 text-xs">{photo.earth_date} • Sol {photo.sol}</p>
      </div>
      <button
        onClick={(e) => {
          e.stopPropagation();
          fav
            ? removeFavorite(`rover-${photo.id}`)
            : addFavorite({
                id: `rover-${photo.id}`,
                type: 'rover',
                title: `Photo ${photo.id} - ${photo.rover.name}`,
                image: photo.img_src,
                sub: `${photo.camera.full_name} • ${photo.earth_date}`,
              });
        }}
        className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/70"
        aria-label={fav ? 'Remove from favorites' : 'Add to favorites'}
      >
        <svg className={`w-4 h-4 ${fav ? 'text-yellow-400' : 'text-white'}`} fill={fav ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
        </svg>
      </button>
    </div>
  );
}
