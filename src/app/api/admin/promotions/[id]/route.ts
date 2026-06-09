import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getAdminApi } from "@/lib/admin-auth";

/** PATCH /api/admin/promotions/[id] — bật/tắt mã toàn sàn. */
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const ctx = await getAdminApi();
  if (!ctx.ok) return NextResponse.json({ error: ctx.error }, { status: ctx.status });

  const parsed = z.object({ isActive: z.boolean() }).safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Dữ liệu không hợp lệ" }, { status: 400 });

  const promotion = await db.promotion.update({
    where: { id: params.id },
    data: { isActive: parsed.data.isActive },
  });
  return NextResponse.json({ promotion });
}

/** DELETE /api/admin/promotions/[id]. */
export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const ctx = await getAdminApi();
  if (!ctx.ok) return NextResponse.json({ error: ctx.error }, { status: ctx.status });

  await db.promotion.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
