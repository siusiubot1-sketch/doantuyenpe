import { db } from "@/lib/db";

/** Danh sách đơn của một người dùng. */
export async function getUserOrders(userId: string) {
  return db.order.findMany({
    where: { userId },
    orderBy: { placedAt: "desc" },
    include: {
      restaurant: { select: { name: true, slug: true, logoImage: true } },
      items: { select: { id: true, name: true, quantity: true } },
    },
  });
}

/** Chi tiết một đơn (kèm kiểm tra quyền sở hữu nếu truyền userId). */
export async function getOrderById(id: string, userId?: string) {
  return db.order.findFirst({
    where: { id, ...(userId ? { userId } : {}) },
    include: {
      restaurant: { select: { id: true, name: true, slug: true, logoImage: true, phone: true, addressLine: true, lat: true, lng: true } },
      address: true,
      items: true,
      payment: true,
      review: { select: { id: true } },
      statusHistory: { orderBy: { createdAt: "asc" } },
      rider: { include: { user: { select: { name: true, image: true } } } },
    },
  });
}

export type UserOrder = Awaited<ReturnType<typeof getUserOrders>>[number];
export type OrderDetail = NonNullable<Awaited<ReturnType<typeof getOrderById>>>;
