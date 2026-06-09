import { create } from "zustand";
import { persist } from "zustand/middleware";

/** Một dòng trong giỏ hàng (đã chốt biến thể + topping). */
export interface CartLineItem {
  /** Khoá dòng duy nhất (gộp món + lựa chọn giống nhau). */
  lineId: string;
  menuItemId: string;
  restaurantId: string;
  restaurantName: string;
  restaurantSlug: string;
  name: string;
  image?: string | null;
  /** Đơn giá đã gồm biến thể + topping. */
  unitPrice: number;
  quantity: number;
  variantName?: string;
  optionNames: string[];
  note?: string;
}

/** Mã giảm giá đã áp dụng (xác thực ở server, lưu lại để hiển thị/đặt hàng). */
export interface AppliedCoupon {
  code: string;
  type: "PERCENT" | "FIXED";
  value: number;
  maxDiscount?: number;
  minOrder?: number;
}

interface CartState {
  items: CartLineItem[];
  coupon: AppliedCoupon | null;
  /** Thêm món. Nếu khác nhà hàng -> xoá giỏ cũ và trả về { replaced: true }. */
  addItem: (item: Omit<CartLineItem, "lineId">) => { replaced: boolean };
  removeLine: (lineId: string) => void;
  updateQty: (lineId: string, quantity: number) => void;
  setCoupon: (coupon: AppliedCoupon | null) => void;
  clear: () => void;
  // Tổng hợp
  totalQty: () => number;
  subtotal: () => number;
  restaurantId: () => string | null;
}

/** Sinh khoá dòng từ món + lựa chọn để gộp các dòng giống hệt nhau. */
function makeLineId(item: Omit<CartLineItem, "lineId">): string {
  return [
    item.menuItemId,
    item.variantName ?? "",
    [...item.optionNames].sort().join("|"),
    item.note ?? "",
  ].join("__");
}

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      coupon: null,

      addItem: (item) => {
        const lineId = makeLineId(item);
        const current = get().items;
        const differentRestaurant =
          current.length > 0 && current[0].restaurantId !== item.restaurantId;

        // Giỏ chỉ chứa món của 1 nhà hàng tại một thời điểm
        const base = differentRestaurant ? [] : current;
        const existing = base.find((l) => l.lineId === lineId);

        if (existing) {
          set({
            items: base.map((l) =>
              l.lineId === lineId ? { ...l, quantity: l.quantity + item.quantity } : l
            ),
          });
        } else {
          set({ items: [...base, { ...item, lineId }] });
        }
        // Đổi nhà hàng -> bỏ mã giảm giá cũ
        if (differentRestaurant) set({ coupon: null });
        return { replaced: differentRestaurant };
      },

      removeLine: (lineId) =>
        set({ items: get().items.filter((l) => l.lineId !== lineId) }),

      updateQty: (lineId, quantity) =>
        set({
          items:
            quantity <= 0
              ? get().items.filter((l) => l.lineId !== lineId)
              : get().items.map((l) => (l.lineId === lineId ? { ...l, quantity } : l)),
        }),

      setCoupon: (coupon) => set({ coupon }),

      clear: () => set({ items: [], coupon: null }),

      totalQty: () => get().items.reduce((s, l) => s + l.quantity, 0),
      subtotal: () => get().items.reduce((s, l) => s + l.unitPrice * l.quantity, 0),
      restaurantId: () => get().items[0]?.restaurantId ?? null,
    }),
    { name: "ngon-cart" }
  )
);
