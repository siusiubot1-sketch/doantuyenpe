import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getApiRestaurant } from "@/lib/restaurant-auth";

async function ownPromo(id: string, restaurantId: string) {
  const p = await db.promotion.findUnique({ where: { id } });
  return p && p.restaurantId === restaurantId ? p : null;
}

/** PATCH /api/restaurant/promotions/[id] — bật/tắt mã. */
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const ctx = await getApiRestaurant();
  if (!ctx.ok) return NextResponse.json({ error: ctx.error }, { status: ctx.status });
  if (!(await ownPromo(params.id, ctx.restaurant.id)))
    return NextResponse.json({ error: "Không tìm thấy mã" }, { status: 404 });

  const parsed = z.object({ isActive: z.boolean() }).safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Dữ liệu không hợp lệ" }, { status: 400 });

  const promotion = await db.promotion.update({
    where: { id: params.id },
    data: { isActive: parsed.data.isActive },
  });
  return NextResponse.json({ promotion });
}

/** DELETE /api/restaurant/promotions/[id]. */
export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const ctx = await getApiRestaurant();
  if (!ctx.ok) return NextResponse.json({ error: ctx.error }, { status: ctx.status });
  if (!(await ownPromo(params.id, ctx.restaurant.id)))
    return NextResponse.json({ error: "Không tìm thấy mã" }, { status: 404 });

  await db.promotion.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
