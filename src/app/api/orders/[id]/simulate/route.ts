import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import type { OrderStatus } from "@prisma/client";
import { STATUS_FLOW, ORDER_STATUS_META } from "@/lib/order-status";
import { ensureDemoRider, placeRiderMidway } from "@/lib/demo-rider";

/**
 * POST /api/orders/[id]/simulate — CHẾ ĐỘ DEMO.
 * Đẩy đơn sang trạng thái kế tiếp để minh hoạ theo dõi realtime
 * (khi chưa có dashboard nhà hàng ở Phase 5). Chỉ chủ đơn được gọi.
 * Khi sang "Đang giao" sẽ gán 1 tài xế demo + toạ độ giữa đường.
 */
export async function POST(_req: Request, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });

  const order = await db.order.findFirst({
    where: { id: params.id, userId: session.user.id },
    include: { restaurant: { select: { lat: true, lng: true } }, address: { select: { lat: true, lng: true } } },
  });
  if (!order) return NextResponse.json({ error: "Không tìm thấy đơn" }, { status: 404 });

  const idx = STATUS_FLOW.indexOf(order.status);
  if (order.status === "COMPLETED" || order.status === "CANCELLED" || idx === -1) {
    return NextResponse.json({ error: "Đơn đã kết thúc" }, { status: 400 });
  }
  const next: OrderStatus = STATUS_FLOW[idx + 1];

  // Gán tài xế demo khi bắt đầu giao
  let riderId: string | undefined;
  if (next === "DELIVERING") {
    const rider = await ensureDemoRider();
    riderId = rider.id;
    await placeRiderMidway(
      rider.id,
      order.restaurant,
      order.address ?? order.restaurant
    );
  }

  await db.$transaction([
    db.order.update({
      where: { id: order.id },
      data: {
        status: next,
        ...(riderId ? { riderId } : {}),
        ...(next === "COMPLETED" ? { completedAt: new Date() } : {}),
        statusHistory: { create: { status: next, note: "Cập nhật (demo)" } },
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
