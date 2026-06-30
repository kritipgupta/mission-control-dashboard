import { create } from 'zustand';

const STORAGE_KEY = 'mission-control-favorites';

function loadFavorites() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch {
    return [];
  }
}

export const useFavoritesStore = create((set, get) => ({
  favorites: loadFavorites(),

  addFavorite: (item) => {
    const exists = get().favorites.some((f) => f.id === item.id);
    if (exists) return;
    const updated = [...get().favorites, { ...item, favoriteDate: new Date().toISOString() }];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    set({ favorites: updated });
  },

  removeFavorite: (id) => {
    const updated = get().favorites.filter((f) => f.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    set({ favorites: updated });
  },

  reorderFavorites: (fromIndex, toIndex) => {
    const updated = [...get().favorites];
    const [moved] = updated.splice(fromIndex, 1);
    updated.splice(toIndex, 0, moved);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    set({ favorites: updated });
  },

  isFavorite: (id) => get().favorites.some((f) => f.id === id),
}));
