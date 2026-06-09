import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getAdminApi } from "@/lib/admin-auth";
import { slugify } from "@/lib/utils";

/** POST /api/admin/categories — tạo danh mục toàn sàn. */
export async function POST(req: Request) {
  const ctx = await getAdminApi();
  if (!ctx.ok) return NextResponse.json({ error: ctx.error }, { status: ctx.status });

  const parsed = z.object({ name: z.string().min(1), icon: z.string().optional() }).safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Tên không hợp lệ" }, { status: 400 });

  const slug = slugify(parsed.data.name);
  const existing = await db.category.findFirst({ where: { OR: [{ name: parsed.data.name }, { slug }] } });
  if (existing) return NextResponse.json({ error: "Danh mục đã tồn tại" }, { status: 409 });

  const count = await db.category.count();
  const category = await db.category.create({
    data: { name: parsed.data.name, slug, icon: parsed.data.icon || null, sortOrder: count },
  });
  return NextResponse.json({ category }, { status: 201 });
}
