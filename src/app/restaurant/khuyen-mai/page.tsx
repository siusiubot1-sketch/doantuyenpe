import { requireRestaurantContext } from "@/lib/restaurant-auth";
import { getRestaurantPromotions } from "@/lib/queries/restaurant-admin";
import { PromotionsManager } from "@/components/restaurant/promotions-manager";

export const dynamic = "force-dynamic";
export const metadata = { title: "Khuyến mãi" };

export default async function PromotionsPage() {
  const { restaurant } = await requireRestaurantContext();
  if (!restaurant) return null;

  const promos = await getRestaurantPromotions(restaurant.id);
  return (
    <PromotionsManager
      initial={promos.map((p) => ({
        id: p.id, code: p.code, title: p.title, type: p.type,
        value: p.value, maxDiscount: p.maxDiscount, minOrder: p.minOrder,
        usedCount: p.usedCount, usageLimit: p.usageLimit, isActive: p.isActive,
      }))}
    />
  );
}
