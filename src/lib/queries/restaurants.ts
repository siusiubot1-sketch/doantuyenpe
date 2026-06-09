import { db } from "@/lib/db";
import { isOpenNow, distanceTo } from "@/lib/restaurant-utils";

/** Bộ lọc danh sách nhà hàng. */
export interface RestaurantFilters {
  category?: string; // slug danh mục
  q?: string; // từ khoá
  sort?: "rating" | "distance" | "price" | "popular";
  openNow?: boolean;
}

/** Lấy toàn bộ danh mục (sắp xếp theo sortOrder). */
export async function getCategories() {
  return db.category.findMany({ orderBy: { sortOrder: "asc" } });
}

const restaurantCardSelect = {
  id: true,
  name: true,
  slug: true,
  description: true,
  coverImage: true,
  logoImage: true,
  city: true,
  addressLine: true,
  lat: true,
  lng: true,
  ratingAvg: true,
  ratingCount: true,
  estimatedPrepMin: true,
  minOrder: true,
  freeShipThreshold: true,
  isFeatured: true,
  category: { select: { name: true, icon: true, slug: true } },
  openingHours: { select: { dayOfWeek: true, openTime: true, closeTime: true, isClosed: true } },
} as const;

/** Nhà hàng nổi bật (cho trang chủ). */
export async function getFeaturedRestaurants(limit = 6) {
  return db.restaurant.findMany({
    where: { status: "ACTIVE", isFeatured: true },
    select: restaurantCardSelect,
    orderBy: { ratingAvg: "desc" },
    take: limit,
  });
}

/** Món bán chạy toàn sàn (cho trang chủ). */
export async function getBestSellerItems(limit = 8) {
  return db.menuItem.findMany({
    where: { isAvailable: true, restaurant: { status: "ACTIVE" } },
    orderBy: { soldCount: "desc" },
    take: limit,
    select: {
      id: true,
      name: true,
      image: true,
      basePrice: true,
      soldCount: true,
      isBestSeller: true,
      restaurant: { select: { name: true, slug: true } },
    },
  });
}

/**
 * Danh sách nhà hàng có lọc/sắp xếp.
 * Lưu ý: "đang mở cửa" và "khoảng cách" tính ở tầng app (cần giờ hiện tại + vị trí)
 * nên được lọc/sắp sau khi truy vấn.
 */
export async function listRestaurants(filters: RestaurantFilters = {}) {
  const { category, q, sort = "rating", openNow } = filters;

  const rows = await db.restaurant.findMany({
    where: {
      status: "ACTIVE",
      ...(category ? { category: { slug: category } } : {}),
      ...(q
        ? {
            OR: [
              { name: { contains: q, mode: "insensitive" } },
              { description: { contains: q, mode: "insensitive" } },
              { menuItems: { some: { name: { contains: q, mode: "insensitive" } } } },
            ],
          }
        : {}),
    },
    select: restaurantCardSelect,
  });

  // Bổ sung dữ liệu dẫn xuất: đang mở? khoảng cách?
  const enriched = rows.map((r) => ({
    ...r,
    open: isOpenNow(r.openingHours),
    distanceKm: distanceTo(r),
  }));

  const filtered = openNow ? enriched.filter((r) => r.open) : enriched;

  filtered.sort((a, b) => {
    switch (sort) {
      case "distance":
        return a.distanceKm - b.distanceKm;
      case "price":
        return a.minOrder - b.minOrder;
      case "popular":
        return b.ratingCount - a.ratingCount;
      case "rating":
      default:
        return b.ratingAvg - a.ratingAvg;
    }
  });

  // Nhà hàng đang mở luôn xếp trước nhà hàng đã đóng (giữ nguyên thứ tự sort bên trong)
  return filtered.sort((a, b) => Number(b.open) - Number(a.open));
}

/** Nhà hàng đã được user yêu thích. */
export async function getFavoriteRestaurants(userId: string) {
  return db.restaurant.findMany({
    where: { status: "ACTIVE", favorites: { some: { userId } } },
    select: restaurantCardSelect,
    orderBy: { ratingAvg: "desc" },
  });
}

/** Món đã được user yêu thích. */
export async function getFavoriteItems(userId: string) {
  return db.menuItem.findMany({
    where: { favorites: { some: { userId } } },
    orderBy: { soldCount: "desc" },
    select: {
      id: true, name: true, image: true, basePrice: true, soldCount: true, isBestSeller: true,
      restaurant: { select: { name: true, slug: true } },
    },
  });
}

/** Chi tiết một nhà hàng theo slug (kèm menu, biến thể, topping, đánh giá). */
export async function getRestaurantBySlug(slug: string) {
  return db.restaurant.findUnique({
    where: { slug },
    include: {
      category: true,
      openingHours: { orderBy: { dayOfWeek: "asc" } },
      menuGroups: {
        orderBy: { sortOrder: "asc" },
        include: {
          items: {
            where: {}, // gồm cả hết hàng để hiển thị "tạm hết"
            orderBy: { sortOrder: "asc" },
            include: {
              variants: { orderBy: { priceDelta: "asc" } },
              optionGroups: { include: { options: true } },
            },
          },
        },
      },
      reviews: {
        orderBy: { createdAt: "desc" },
        take: 20,
        include: { user: { select: { name: true, image: true } } },
      },
    },
  });
}

// Kiểu dữ liệu suy ra để dùng ở component
export type RestaurantCard = Awaited<ReturnType<typeof listRestaurants>>[number];
export type FeaturedRestaurant = Awaited<ReturnType<typeof getFeaturedRestaurants>>[number];
export type BestSellerItem = Awaited<ReturnType<typeof getBestSellerItems>>[number];
export type RestaurantDetail = NonNullable<Awaited<ReturnType<typeof getRestaurantBySlug>>>;
export type MenuItemDetail = RestaurantDetail["menuGroups"][number]["items"][number];
