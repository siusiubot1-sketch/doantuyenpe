import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getApiRestaurant } from "@/lib/restaurant-auth";

const hourSchema = z.object({
  dayOfWeek: z.number().int().min(0).max(6),
  openTime: z.string(),
  closeTime: z.string(),
  isClosed: z.boolean(),
});

const settingsSchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().optional(),
  phone: z.string().optional(),
  addressLine: z.string().optional(),
  city: z.string().optional(),
  baseShippingFee: z.coerce.number().int().min(0).optional(),
  baseDistanceKm: z.coerce.number().min(0).optional(),
  perKmFee: z.coerce.number().int().min(0).optional(),
  maxRadiusKm: z.coerce.number().min(0).optional(),
  freeShipThreshold: z.coerce.number().int().min(0).nullable().optional(),
  minOrder: z.coerce.number().int().min(0).optional(),
  estimatedPrepMin: z.coerce.number().int().min(0).optional(),
  openingHours: z.array(hourSchema).optional(),
});

/** PATCH /api/restaurant/settings — cập nhật thông tin, phí ship & giờ mở cửa. */
export async function PATCH(req: Request) {
  const ctx = await getApiRestaurant();
  if (!ctx.ok) return NextResponse.json({ error: ctx.error }, { status: ctx.status });

  const parsed = settingsSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ" }, { status: 400 });
  }
  const { openingHours, ...info } = parsed.data;

  await db.restaurant.update({
    where: { id: ctx.restaurant.id },
    data: {
      ...Object.fromEntries(Object.entries(info).filter(([, v]) => v !== undefined)),
    },
  });

  // Upsert giờ mở cửa theo từng ngày
  if (openingHours) {
    for (const h of openingHours) {
      await db.openingHour.upsert({
        where: { restaurantId_dayOfWeek: { restaurantId: ctx.restaurant.id, dayOfWeek: h.dayOfWeek } },
        create: { restaurantId: ctx.restaurant.id, ...h },
        update: { openTime: h.openTime, closeTime: h.closeTime, isClosed: h.isClosed },
      });
    }
  }

  return NextResponse.json({ ok: true });
}
