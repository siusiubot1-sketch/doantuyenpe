import { Suspense } from "react";
import { Search } from "lucide-react";
import { RestaurantCard } from "@/components/restaurant-card";
import { RestaurantFilterBar } from "@/components/restaurant-filter-bar";
import { getCategories, listRestaurants, type RestaurantFilters } from "@/lib/queries/restaurants";

export const dynamic = "force-dynamic";
export const metadata = { title: "Nhà hàng" };

type SearchParams = { [key: string]: string | string[] | undefined };

function pickSort(v?: string): RestaurantFilters["sort"] {
  return v === "distance" || v === "price" || v === "popular" ? v : "rating";
}

export default async function RestaurantsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const category = typeof searchParams["danh-muc"] === "string" ? searchParams["danh-muc"] : undefined;
  const q = typeof searchParams.q === "string" ? searchParams.q : undefined;
  const sort = pickSort(typeof searchParams.sapxep === "string" ? searchParams.sapxep : undefined);
  const openNow = searchParams.mo === "1";

  const [categories, restaurants] = await Promise.all([
    getCategories().catch(() => []),
    listRestaurants({ category, q, sort, openNow }).catch(() => []),
  ]);

  return (
    <div className="container py-8">
      <header className="mb-6">
        <h1 className="font-display text-3xl font-extrabold tracking-tight">
          {q ? `Kết quả cho "${q}"` : "Khám phá nhà hàng"}
        </h1>
        <p className="mt-1 text-muted-foreground">
          {restaurants.length} nhà hàng {openNow ? "đang mở cửa" : "quanh bạn"}
        </p>
      </header>

      <Suspense fallback={<div className="h-24" />}>
        <RestaurantFilterBar categories={categories} />
      </Suspense>

      <div className="mt-8">
        {restaurants.length === 0 ? (
          <EmptyState hasQuery={!!q || !!category || openNow} />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {restaurants.map((r) => (
              <RestaurantCard key={r.slug} r={r} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function EmptyState({ hasQuery }: { hasQuery: boolean }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed py-20 text-center">
      <span className="grid h-16 w-16 place-items-center rounded-2xl bg-muted text-2xl">
        <Search className="h-7 w-7 text-muted-foreground" />
      </span>
      <h3 className="mt-4 text-lg font-bold">Không tìm thấy nhà hàng</h3>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">
        {hasQuery
          ? "Thử thay đổi bộ lọc hoặc từ khoá tìm kiếm khác nhé."
          : "Cấu hình DATABASE_URL và chạy npm run db:seed để nạp dữ liệu mẫu."}
      </p>
    </div>
  );
}
