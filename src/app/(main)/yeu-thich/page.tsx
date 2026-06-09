import Link from "next/link";
import { Heart } from "lucide-react";
import { requireUser } from "@/lib/session";
import { getFavoriteRestaurants, getFavoriteItems } from "@/lib/queries/restaurants";
import { RestaurantCard } from "@/components/restaurant-card";
import { BestSellerCard } from "@/components/best-seller-card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

export const dynamic = "force-dynamic";
export const metadata = { title: "Yêu thích" };

export default async function FavoritesPage() {
  const user = await requireUser("/yeu-thich");
  const [restaurants, items] = await Promise.all([
    getFavoriteRestaurants(user.id).catch(() => []),
    getFavoriteItems(user.id).catch(() => []),
  ]);

  const empty = restaurants.length === 0 && items.length === 0;

  return (
    <div className="container py-8">
      <h1 className="font-display text-3xl font-extrabold tracking-tight">Yêu thích ❤️</h1>

      {empty ? (
        <div className="mt-10 flex flex-col items-center rounded-3xl border border-dashed py-16 text-center">
          <span className="grid h-16 w-16 place-items-center rounded-2xl bg-brand/10 text-2xl">
            <Heart className="h-7 w-7 text-brand" />
          </span>
          <h2 className="mt-4 text-lg font-bold">Chưa có mục yêu thích</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Bấm trái tim ở nhà hàng/món bạn thích để lưu lại đây nhé!
          </p>
          <Button asChild variant="gradient" className="mt-5">
            <Link href="/nha-hang">Khám phá ngay</Link>
          </Button>
        </div>
      ) : (
        <Tabs defaultValue="restaurants" className="mt-6">
          <TabsList>
            <TabsTrigger value="restaurants">Nhà hàng ({restaurants.length})</TabsTrigger>
            <TabsTrigger value="items">Món ăn ({items.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="restaurants">
            {restaurants.length === 0 ? (
              <p className="py-10 text-center text-muted-foreground">Chưa lưu nhà hàng nào.</p>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {restaurants.map((r) => (
                  <RestaurantCard key={r.slug} r={r} />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="items">
            {items.length === 0 ? (
              <p className="py-10 text-center text-muted-foreground">Chưa lưu món nào.</p>
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
                {items.map((item) => (
                  <BestSellerCard key={item.id} item={item} />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
