import { requireRestaurantContext } from "@/lib/restaurant-auth";
import { getRestaurantMenu, getUngroupedItems } from "@/lib/queries/restaurant-admin";
import { MenuManager } from "@/components/restaurant/menu-manager";

export const dynamic = "force-dynamic";
export const metadata = { title: "Quản lý thực đơn" };

export default async function MenuPage() {
  const { restaurant } = await requireRestaurantContext();
  if (!restaurant) return null;

  const [groups, ungrouped] = await Promise.all([
    getRestaurantMenu(restaurant.id),
    getUngroupedItems(restaurant.id),
  ]);

  return <MenuManager groups={groups} ungrouped={ungrouped} />;
}
