import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getApiRestaurant } from "@/lib/restaurant-auth";

async function ownGroup(groupId: string, restaurantId: string) {
  const g = await db.menuGroup.findUnique({ where: { id: groupId } });
  return g && g.restaurantId === restaurantId ? g : null;
}

/** PATCH /api/restaurant/menu/groups/[id] — đổi tên nhóm. */
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const ctx = await getApiRestaurant();
  if (!ctx.ok) return NextResponse.json({ error: ctx.error }, { status: ctx.status });
  if (!(await ownGroup(params.id, ctx.restaurant.id)))
    return NextResponse.json({ error: "Không tìm thấy nhóm" }, { status: 404 });

  const parsed = z.object({ name: z.string().min(1) }).safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Tên không hợp lệ" }, { status: 400 });

  const group = await db.menuGroup.update({ where: { id: params.id }, data: { name: parsed.data.name } });
  return NextResponse.json({ group });
}

/** DELETE /api/restaurant/menu/groups/[id] — xoá nhóm (món trong nhóm chuyển về "chưa phân loại"). */
export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const ctx = await getApiRestaurant();
  if (!ctx.ok) return NextResponse.json({ error: ctx.error }, { status: ctx.status });
  if (!(await ownGroup(params.id, ctx.restaurant.id)))
    return NextResponse.json({ error: "Không tìm thấy nhóm" }, { status: 404 });

  await db.menuGroup.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
