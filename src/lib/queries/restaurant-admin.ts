import { db } from "@/lib/db";
import type { OrderStatus } from "@prisma/client";

/** Thống kê tổng quan cho dashboard nhà hàng. */
export async function getRestaurantStats(restaurantId: string) {
  const now = new Date();
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const start7d = new Date(startToday);
  start7d.setDate(start7d.getDate() - 6); // gồm hôm nay -> 7 ngày

  const [orders7d, pendingCount, ratingRow, topItemsRaw] = await Promise.all([
    db.order.findMany({
      where: { restaurantId, status: { not: "CANCELLED" }, placedAt: { gte: start7d } },
      select: { total: true, placedAt: true },
    }),
    db.order.count({ where: { restaurantId, status: "PENDING" } }),
    db.restaurant.findUnique({ where: { id: restaurantId }, select: { ratingAvg: true, ratingCount: true } }),
    db.orderItem.groupBy({
      by: ["name"],
      where: { order: { restaurantId, status: { not: "CANCELLED" } } },
      _sum: { quantity: true },
      orderBy: { _sum: { quantity: "desc" } },
      take: 5,
    }),
  ]);

  // Doanh thu theo ngày (7 ngày)
  const byDay: { label: string; revenue: number; orders: number }[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(start7d);
    d.setDate(start7d.getDate() + i);
    const next = new Date(d);
    next.setDate(d.getDate() + 1);
    const dayOrders = orders7d.filter((o) => o.placedAt >= d && o.placedAt < next);
    byDay.push({
      label: ["CN", "T2", "T3", "T4", "T5", "T6", "T7"][d.getDay()],
      revenue: dayOrders.reduce((s, o) => s + o.total, 0),
      orders: dayOrders.length,
    });
  }

  const todayOrders = orders7d.filter((o) => o.placedAt >= startToday);
  const revenueToday = todayOrders.reduce((s, o) => s + o.total, 0);
  const revenue7d = orders7d.reduce((s, o) => s + o.total, 0);

  return {
    revenueToday,
    ordersToday: todayOrders.length,
    revenue7d,
    orders7d: orders7d.length,
    pendingCount,
    ratingAvg: ratingRow?.ratingAvg ?? 0,
    ratingCount: ratingRow?.ratingCount ?? 0,
    byDay,
    topItems: topItemsRaw.map((t) => ({ name: t.name, quantity: t._sum.quantity ?? 0 })),
  };
}

/** Danh sách đơn của nhà hàng (lọc theo trạng thái nếu có). */
export async function getRestaurantOrders(restaurantId: string, status?: OrderStatus) {
  return db.order.findMany({
    where: { restaurantId, ...(status ? { status } : {}) },
    orderBy: { placedAt: "desc" },
    take: 60,
    include: {
      items: { select: { id: true, name: true, quantity: true, note: true } },
      address: { select: { recipient: true, phone: true, line: true, district: true } },
      user: { select: { name: true } },
    },
  });
}

/** Menu đầy đủ để quản lý (nhóm + món + biến thể + topping). */
export async function getRestaurantMenu(restaurantId: string) {
  return db.menuGroup.findMany({
    where: { restaurantId },
    orderBy: { sortOrder: "asc" },
    include: {
      items: {
        orderBy: { sortOrder: "asc" },
        include: { variants: true, optionGroups: { include: { options: true } } },
      },
    },
  });
}

/** Món chưa thuộc nhóm nào (groupId null). */
export async function getUngroupedItems(restaurantId: string) {
  return db.menuItem.findMany({
    where: { restaurantId, groupId: null },
    orderBy: { sortOrder: "asc" },
    include: { variants: true, optionGroups: { include: { options: true } } },
  });
}

/** Mã khuyến mãi của nhà hàng. */
export async function getRestaurantPromotions(restaurantId: string) {
  return db.promotion.findMany({ where: { restaurantId }, orderBy: { createdAt: "desc" } });
}

export type RestaurantStats = Awaited<ReturnType<typeof getRestaurantStats>>;
export type RestaurantAdminOrder = Awaited<ReturnType<typeof getRestaurantOrders>>[number];
export type RestaurantMenuGroup = Awaited<ReturnType<typeof getRestaurantMenu>>[number];
export type RestaurantMenuItem = RestaurantMenuGroup["items"][number];
