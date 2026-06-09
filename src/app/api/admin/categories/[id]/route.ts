import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getAdminApi } from "@/lib/admin-auth";
import { slugify } from "@/lib/utils";

/** PATCH /api/admin/categories/[id] — sửa danh mục. */
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const ctx = await getAdminApi();
  if (!ctx.ok) return NextResponse.json({ error: ctx.error }, { status: ctx.status });

  const parsed = z
    .object({ name: z.string().min(1).optional(), icon: z.string().optional() })
    .safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Dữ liệu không hợp lệ" }, { status: 400 });

  const category = await db.category.update({
    where: { id: params.id },
    data: {
      ...(parsed.data.name ? { name: parsed.data.name, slug: slugify(parsed.data.name) } : {}),
      ...(parsed.data.icon !== undefined ? { icon: parsed.data.icon || null } : {}),
    },
  });
  return NextResponse.json({ category });
}

/** DELETE /api/admin/categories/[id]. */
export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const ctx = await getAdminApi();
  if (!ctx.ok) return NextResponse.json({ error: ctx.error }, { status: ctx.status });

  await db.category.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
