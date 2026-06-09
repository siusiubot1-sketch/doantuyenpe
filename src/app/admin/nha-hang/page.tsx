import { listAllRestaurants } from "@/lib/queries/admin";
import { RestaurantsManager } from "@/components/admin/restaurants-manager";

export const dynamic = "force-dynamic";
export const metadata = { title: "Quản lý nhà hàng" };

export default async function AdminRestaurantsPage() {
  const restaurants = await listAllRestaurants();
  return <RestaurantsManager initial={restaurants} />;
}
