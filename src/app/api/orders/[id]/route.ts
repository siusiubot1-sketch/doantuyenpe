import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";

/**
 * GET /api/orders/[id] — trạng thái đơn (để theo dõi realtime bằng polling).
 * Chỉ chủ đơn (hoặc admin) được xem.
 */
export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });

  const order = await db.order.findFirst({
    where: {
      id: params.id,
      ...(session.user.role === "ADMIN" ? {} : { userId: session.user.id }),
    },
    select: {
      id: true,
      status: true,
      estimatedReadyAt: true,
      driverNote: true,
      restaurant: { select: { name: true, lat: true, lng: true } },
      address: { select: { lat: true, lng: true, recipient: true } },
      statusHistory: { orderBy: { createdAt: "asc" }, select: { status: true, note: true, createdAt: true } },
      rider: {
        select: {
          currentLat: true,
          currentLng: true,
          vehiclePlate: true,
          phone: true,
          user: { select: { name: true, image: true } },
        },
      },
    },
  });

  if (!order) return NextResponse.json({ error: "Không tìm thấy" }, { status: 404 });
  return NextResponse.json({ order });
}
