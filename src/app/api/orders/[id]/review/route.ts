import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { db } from "@/lib/db";

const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().max(1000).optional(),
});

/** POST /api/orders/[id]/review — đánh giá đơn đã hoàn tất. */
export async function POST(req: Request, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });

  const parsed = reviewSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Dữ liệu không hợp lệ" }, { status: 400 });

  const order = await db.order.findFirst({
    where: { id: params.id, userId: session.user.id },
    include: { review: true },
  });
  if (!order) return NextResponse.json({ error: "Không tìm thấy đơn" }, { status: 404 });
  if (order.status !== "COMPLETED") {
    return NextResponse.json({ error: "Chỉ đánh giá được đơn đã hoàn tất" }, { status: 400 });
  }
  if (order.review) return NextResponse.json({ error: "Đơn này đã được đánh giá" }, { status: 409 });

  await db.$transaction(async (tx) => {
    await tx.review.create({
      data: {
        userId: session.user.id,
        restaurantId: order.restaurantId,
        orderId: order.id,
        rating: parsed.data.rating,
        comment: parsed.data.comment || null,
      },
    });

    // Cập nhật điểm trung bình nhà hàng (denormalized)
    const agg = await tx.review.aggregate({
      where: { restaurantId: order.restaurantId },
      _avg: { rating: true },
      _count: true,
    });
    await tx.restaurant.update({
      where: { id: order.restaurantId },
      data: {
        ratingAvg: Math.round((agg._avg.rating ?? 0) * 10) / 10,
        ratingCount: agg._count,
      },
    });
  });

  return NextResponse.json({ ok: true });
}
