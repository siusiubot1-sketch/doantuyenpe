import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";

/** GET /api/favorites — danh sách id nhà hàng & món đã yêu thích. */
export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ restaurantIds: [], menuItemIds: [] });

  const favs = await db.favorite.findMany({
    where: { userId: session.user.id },
    select: { restaurantId: true, menuItemId: true },
  });

  return NextResponse.json({
    restaurantIds: favs.map((f) => f.restaurantId).filter(Boolean),
    menuItemIds: favs.map((f) => f.menuItemId).filter(Boolean),
  });
}

/** POST /api/favorites — bật/tắt yêu thích cho 1 nhà hàng hoặc 1 món. */
export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Vui lòng đăng nhập" }, { status: 401 });

  const { restaurantId, menuItemId } = await req.json().catch(() => ({}));
  if (!restaurantId && !menuItemId) {
    return NextResponse.json({ error: "Thiếu tham số" }, { status: 400 });
  }

  const where = restaurantId
    ? { userId_restaurantId: { userId: session.user.id, restaurantId } }
    : { userId_menuItemId: { userId: session.user.id, menuItemId } };

  const existing = await db.favorite.findUnique({ where });
  if (existing) {
    await db.favorite.delete({ where: { id: existing.id } });
    return NextResponse.json({ active: false });
  }

  await db.favorite.create({
    data: { userId: session.user.id, restaurantId: restaurantId ?? null, menuItemId: menuItemId ?? null },
  });
  return NextResponse.json({ active: true });
}
