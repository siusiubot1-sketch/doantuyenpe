import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getAdminApi } from "@/lib/admin-auth";

const schema = z.object({
  status: z.enum(["PENDING", "ACTIVE", "SUSPENDED", "CLOSED"]).optional(),
  isFeatured: z.boolean().optional(),
});

/** PATCH /api/admin/restaurants/[id] — duyệt/khoá/đề cử nhà hàng. */
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const ctx = await getAdminApi();
  if (!ctx.ok) return NextResponse.json({ error: ctx.error }, { status: ctx.status });

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Dữ liệu không hợp lệ" }, { status: 400 });

  const restaurant = await db.restaurant.update({
    where: { id: params.id },
    data: {
      ...(parsed.data.status !== undefined ? { status: parsed.data.status } : {}),
      ...(parsed.data.isFeatured !== undefined ? { isFeatured: parsed.data.isFeatured } : {}),
    },
  });
  return NextResponse.json({ restaurant });
}
