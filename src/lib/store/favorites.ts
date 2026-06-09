import { create } from "zustand";

/**
 * Store yêu thích — tải 1 lần danh sách id từ server rồi toggle lạc quan.
 * FavoriteButton đọc trạng thái theo id để hiển thị tim đỏ.
 */
interface FavoritesState {
  restaurantIds: Set<string>;
  menuItemIds: Set<string>;
  loaded: boolean;
  load: () => Promise<void>;
  isFav: (target: { restaurantId?: string; menuItemId?: string }) => boolean;
  toggle: (target: { restaurantId?: string; menuItemId?: string }) => Promise<boolean>;
}

export const useFavorites = create<FavoritesState>((set, get) => ({
  restaurantIds: new Set(),
  menuItemIds: new Set(),
  loaded: false,

  load: async () => {
    if (get().loaded) return;
    try {
      const res = await fetch("/api/favorites");
      const json = await res.json();
      set({
        restaurantIds: new Set(json.restaurantIds ?? []),
        menuItemIds: new Set(json.menuItemIds ?? []),
        loaded: true,
      });
    } catch {
      set({ loaded: true });
    }
  },

  isFav: ({ restaurantId, menuItemId }) => {
    if (restaurantId) return get().restaurantIds.has(restaurantId);
    if (menuItemId) return get().menuItemIds.has(menuItemId);
    return false;
  },

  toggle: async (target) => {
    const { restaurantId, menuItemId } = target;
    // Cập nhật lạc quan
    set((s) => {
      const rs = new Set(s.restaurantIds);
      const ms = new Set(s.menuItemIds);
      if (restaurantId) rs.has(restaurantId) ? rs.delete(restaurantId) : rs.add(restaurantId);
      if (menuItemId) ms.has(menuItemId) ? ms.delete(menuItemId) : ms.add(menuItemId);
      return { restaurantIds: rs, menuItemIds: ms };
    });

    try {
      const res = await fetch("/api/favorites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(target),
      });
      if (res.status === 401) {
        // Chưa đăng nhập -> hoàn tác
        set((s) => {
          const rs = new Set(s.restaurantIds);
          const ms = new Set(s.menuItemIds);
          if (restaurantId) rs.delete(restaurantId);
          if (menuItemId) ms.delete(menuItemId);
          return { restaurantIds: rs, menuItemIds: ms };
        });
        return false;
      }
      const json = await res.json();
      return !!json.active;
    } catch {
      return get().isFav(target);
    }
  },
}));
