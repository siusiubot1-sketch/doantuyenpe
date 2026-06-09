import { db } from "@/lib/db";

/** Thống kê tổng toàn sàn cho dashboard admin. */
export async function getAdminStats() {
  const now = new Date();
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const start7d = new Date(startToday);
  start7d.setDate(start7d.getDate() - 6);

  const [orders7d, allOrdersAgg, usersCount, newUsers7d, restaurantsCount, pendingRestaurants, topRaw] =
    await Promise.all([
      db.order.findMany({
        where: { status: { not: "CANCELLED" }, placedAt: { gte: start7d } },
        select: { total: true, placedAt: true },
      }),
      db.order.aggregate({ where: { status: { not: "CANCELLED" } }, _sum: { total: true }, _count: true }),
      db.user.count(),
      db.user.count({ where: { createdAt: { gte: start7d } } }),
      db.restaurant.count(),
      db.restaurant.count({ where: { status: "PENDING" } }),
      db.order.groupBy({
        by: ["restaurantId"],
        where: { status: { not: "CANCELLED" } },
        _sum: { total: true },
        _count: true,
        orderBy: { _sum: { total: "desc" } },
        take: 5,
      }),
    ]);

  // Doanh thu 7 ngày
  const byDay: { label: string; revenue: number }[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(start7d);
    d.setDate(start7d.getDate() + i);
    const next = new Date(d);
    next.setDate(d.getDate() + 1);
    byDay.push({
      label: ["CN", "T2", "T3", "T4", "T5", "T6", "T7"][d.getDay()],
      revenue: orders7d.filter((o) => o.placedAt >= d && o.placedAt < next).reduce((s, o) => s + o.total, 0),
    });
  }

  // Tên các nhà hàng top
  const topRestaurants = await Promise.all(
    topRaw.map(async (t) => {
      const r = await db.restaurant.findUnique({ where: { id: t.restaurantId }, select: { name: true } });
      return { name: r?.name ?? "—", revenue: t._sum.total ?? 0, orders: t._count };
    })
  );

  return {
    gmv: allOrdersAgg._sum.total ?? 0,
    totalOrders: allOrdersAgg._count,
    revenueToday: orders7d.filter((o) => o.placedAt >= startToday).reduce((s, o) => s + o.total, 0),
    usersCount,
    newUsers7d,
    restaurantsCount,
    pendingRestaurants,
    byDay,
    topRestaurants,
  };
}

/** Danh sách tất cả nhà hàng (để duyệt/quản lý). */
export async function listAllRestaurants() {
  return db.restaurant.findMany({
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    select: {
      id: true, name: true, slug: true, status: true, city: true,
      ratingAvg: true, ratingCount: true, isFeatured: true, logoImage: true,
      owner: { select: { name: true, email: true } },
      _count: { select: { orders: true, menuItems: true } },
    },
  });
}

/** Danh sách người dùng. */
export async function listUsers() {
  return db.user.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    select: {
      id: true, name: true, email: true, role: true, image: true, createdAt: true,
      _count: { select: { orders: true } },
    },
  });
}

/** Danh mục toàn hệ thống. */
export async function listCategories() {
  return db.category.findMany({
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { restaurants: true } } },
  });
}

/** Mã giảm giá toàn sàn (restaurantId = null). */
export async function listGlobalPromotions() {
  return db.promotion.findMany({ where: { restaurantId: null }, orderBy: { createdAt: "desc" } });
}

export type AdminRestaurant = Awaited<ReturnType<typeof listAllRestaurants>>[number];
export type AdminUser = Awaited<ReturnType<typeof listUsers>>[number];
export type AdminCategory = Awaited<ReturnType<typeof listCategories>>[number];
