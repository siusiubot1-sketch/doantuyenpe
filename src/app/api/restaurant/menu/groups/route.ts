import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getApiRestaurant } from "@/lib/restaurant-auth";

/** POST /api/restaurant/menu/groups — tạo nhóm món. */
export async function POST(req: Request) {
  const ctx = await getApiRestaurant();
  if (!ctx.ok) return NextResponse.json({ error: ctx.error }, { status: ctx.status });

  const parsed = z.object({ name: z.string().min(1) }).safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Tên nhóm không hợp lệ" }, { status: 400 });

  const count = await db.menuGroup.count({ where: { restaurantId: ctx.restaurant.id } });
  const group = await db.menuGroup.create({
    data: { restaurantId: ctx.restaurant.id, name: parsed.data.name, sortOrder: count },
  });
  return NextResponse.json({ group }, { status: 201 });
}
