import { create } from 'zustand';
import { favoriteService } from '@/services/favoriteService';

interface FavoritesState {
  ids: ReadonlySet<string>;
  load: () => Promise<void>;
  clear: () => void;
  /** يضيف العقار أو يزيله حسب حالته الحالية، ويُرجع الحالة الجديدة. */
  toggle: (propertyId: string) => Promise<boolean>;
}

/** مفضلة المستخدم الحالي، مشتركة بين كل الكروت والصفحات. */
export const useFavoritesStore = create<FavoritesState>()((set, get) => ({
  ids: new Set(),

  load: async () => {
    try {
      set({ ids: new Set(await favoriteService.getIds()) });
    } catch {
      // Error handled by API interceptor
    }
  },

  clear: () => set({ ids: new Set() }),

  toggle: async (propertyId) => {
    const adding = !get().ids.has(propertyId);
    if (adding) await favoriteService.addToFavorites(propertyId);
    else await favoriteService.removeFromFavorites(propertyId);

    const ids = new Set(get().ids);
    if (adding) ids.add(propertyId);
    else ids.delete(propertyId);
    set({ ids });
    return adding;
  },
}));
