import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/lib/db";

/**
 * Lấy nhà hàng mà user đang quản lý.
 * - RESTAURANT: nhà hàng do mình sở hữu (ownerId).
 * - ADMIN: nhà hàng đầu tiên (để xem demo dashboard).
 */
export async function getManagedRestaurant(userId: string, role: string) {
  if (role === "ADMIN") {
    return db.restaurant.findFirst({ orderBy: { createdAt: "asc" } });
  }
  return db.restaurant.findUnique({ where: { ownerId: userId } });
}

/** Guard cho khu vực /restaurant — trả về user + nhà hàng đang quản lý. */
export async function requireRestaurantContext() {
  const session = await auth();
  if (!session?.user) redirect("/dang-nhap?callbackUrl=/restaurant");
  if (!["RESTAURANT", "ADMIN"].includes(session.user.role)) redirect("/");

  const restaurant = await getManagedRestaurant(session.user.id, session.user.role);
  return { user: session.user, restaurant };
}

/** Dùng trong API: xác thực quyền sở hữu một nhà hàng theo id. */
export async function authorizeRestaurant(restaurantId: string) {
  const session = await auth();
  if (!session?.user) return { ok: false as const, status: 401, error: "Chưa đăng nhập" };
  if (!["RESTAURANT", "ADMIN"].includes(session.user.role)) {
    return { ok: false as const, status: 403, error: "Không có quyền" };
  }
  const restaurant = await db.restaurant.findUnique({ where: { id: restaurantId } });
  if (!restaurant) return { ok: false as const, status: 404, error: "Không tìm thấy nhà hàng" };
  if (session.user.role !== "ADMIN" && restaurant.ownerId !== session.user.id) {
    return { ok: false as const, status: 403, error: "Không có quyền với nhà hàng này" };
  }
  return { ok: true as const, restaurant, user: session.user };
}

/** Lấy nhà hàng đang quản lý cho API ghi dữ liệu (không cần id sẵn). */
export async function getApiRestaurant() {
  const session = await auth();
  if (!session?.user) return { ok: false as const, status: 401, error: "Chưa đăng nhập" };
  if (!["RESTAURANT", "ADMIN"].includes(session.user.role)) {
    return { ok: false as const, status: 403, error: "Không có quyền" };
  }
  const restaurant = await getManagedRestaurant(session.user.id, session.user.role);
  if (!restaurant) return { ok: false as const, status: 404, error: "Chưa có nhà hàng" };
  return { ok: true as const, restaurant, user: session.user };
}
