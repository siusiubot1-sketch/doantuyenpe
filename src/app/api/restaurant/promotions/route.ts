import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getApiRestaurant } from "@/lib/restaurant-auth";

const promoSchema = z.object({
  code: z.string().min(3).max(20),
  title: z.string().min(1),
  description: z.string().optional(),
  type: z.enum(["PERCENT", "FIXED"]),
  value: z.coerce.number().int().positive(),
  maxDiscount: z.coerce.number().int().positive().optional().nullable(),
  minOrder: z.coerce.number().int().min(0).default(0),
  usageLimit: z.coerce.number().int().positive().optional().nullable(),
  endsAt: z.string().optional(),
});

/** POST /api/restaurant/promotions — tạo mã khuyến mãi cho nhà hàng. */
export async function POST(req: Request) {
  const ctx = await getApiRestaurant();
  if (!ctx.ok) return NextResponse.json({ error: ctx.error }, { status: ctx.status });

  const parsed = promoSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ" }, { status: 400 });
  }
  const d = parsed.data;
  const code = d.code.toUpperCase();

  const existing = await db.promotion.findUnique({ where: { code } });
  if (existing) return NextResponse.json({ error: "Mã này đã tồn tại" }, { status: 409 });

  if (d.type === "PERCENT" && d.value > 100) {
    return NextResponse.json({ error: "Phần trăm giảm không quá 100" }, { status: 400 });
  }

  const promotion = await db.promotion.create({
    data: {
      restaurantId: ctx.restaurant.id,
      code,
      title: d.title,
      description: d.description || null,
      type: d.type,
      value: d.value,
      maxDiscount: d.maxDiscount ?? null,
      minOrder: d.minOrder,
      usageLimit: d.usageLimit ?? null,
      endsAt: d.endsAt ? new Date(d.endsAt) : null,
    },
  });

  return NextResponse.json({ promotion }, { status: 201 });
}
