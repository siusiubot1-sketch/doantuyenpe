import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { ORDER_STATUS_META } from "@/lib/order-status";
import { ensureDemoRider, placeRiderMidway } from "@/lib/demo-rider";

const schema = z.object({
  status: z.enum(["CONFIRMED", "PREPARING", "READY", "DELIVERING", "COMPLETED", "CANCELLED"]),
});

/** POST /api/restaurant/orders/[id]/status — nhà hàng cập nhật trạng thái đơn. */
export async function POST(req: Request, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user || !["RESTAURANT", "ADMIN"].includes(session.user.role)) {
    return NextResponse.json({ error: "Không có quyền" }, { status: 403 });
  }

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Trạng thái không hợp lệ" }, { status: 400 });

  const order = await db.order.findUnique({
    where: { id: params.id },
    include: { restaurant: { select: { ownerId: true, lat: true, lng: true } }, address: { select: { lat: true, lng: true } } },
  });
  if (!order) return NextResponse.json({ error: "Không tìm thấy đơn" }, { status: 404 });
  if (session.user.role !== "ADMIN" && order.restaurant.ownerId !== session.user.id) {
    return NextResponse.json({ error: "Không có quyền với đơn này" }, { status: 403 });
  }

  const next = parsed.data.status;

  // Gán tài xế demo khi chuyển sang "Đang giao"
  let riderId: string | undefined;
  if (next === "DELIVERING" && !order.riderId) {
    const rider = await ensureDemoRider();
    riderId = rider.id;
    await placeRiderMidway(rider.id, order.restaurant, order.address ?? order.restaurant);
  }

  await db.$transaction([
    db.order.update({
      where: { id: order.id },
      data: {
        status: next,
        ...(riderId ? { riderId } : {}),
        ...(next === "COMPLETED" ? { completedAt: new Date() } : {}),
        statusHistory: { create: { status: next, note: "Nhà hàng cập nhật" } },
      },
    }),
    db.notification.create({
      data: {
        userId: order.userId,
        type: "ORDER_UPDATE",
        title: `Đơn ${order.code}: ${ORDER_STATUS_META[next].label}`,
        body: `${ORDER_STATUS_META[next].emoji} Trạng thái đơn vừa được cập nhật.`,
        link: `/don-hang/${order.id}`,
      },
    }),
  ]);

  return NextResponse.json({ status: next });
}
