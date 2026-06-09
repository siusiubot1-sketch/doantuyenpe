import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getAdminApi } from "@/lib/admin-auth";

const schema = z.object({ role: z.enum(["CUSTOMER", "RESTAURANT", "ADMIN", "RIDER"]) });

/** PATCH /api/admin/users/[id] — đổi vai trò người dùng. */
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const ctx = await getAdminApi();
  if (!ctx.ok) return NextResponse.json({ error: ctx.error }, { status: ctx.status });

  // Không cho tự hạ quyền chính mình (tránh khoá mất quyền admin)
  if (params.id === ctx.user.id) {
    return NextResponse.json({ error: "Không thể đổi vai trò của chính bạn" }, { status: 400 });
  }

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Vai trò không hợp lệ" }, { status: 400 });

  const user = await db.user.update({
    where: { id: params.id },
    data: { role: parsed.data.role },
    select: { id: true, role: true },
  });
  return NextResponse.json({ user });
}
