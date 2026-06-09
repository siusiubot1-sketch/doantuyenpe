import { requireRestaurantContext } from "@/lib/restaurant-auth";
import { getRestaurantOrders } from "@/lib/queries/restaurant-admin";
import { OrdersManager } from "@/components/restaurant/orders-manager";

export const dynamic = "force-dynamic";
export const metadata = { title: "Quản lý đơn hàng" };

export default async function RestaurantOrdersPage() {
  const { restaurant } = await requireRestaurantContext();
  if (!restaurant) return null;

  const orders = await getRestaurantOrders(restaurant.id);
  // Chuẩn hoá Date -> ISO để khớp dữ liệu polling
  const initial = orders.map((o) => ({ ...o, placedAt: o.placedAt.toISOString() }));

  return <OrdersManager initialOrders={initial} />;
}
