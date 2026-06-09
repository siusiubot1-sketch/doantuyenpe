import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";

/** GET /api/notifications — danh sách thông báo + số chưa đọc. */
export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ notifications: [], unread: 0 });

  const [notifications, unread] = await Promise.all([
    db.notification.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
    db.notification.count({ where: { userId: session.user.id, isRead: false } }),
  ]);

  return NextResponse.json({ notifications, unread });
}

/** POST /api/notifications/read — đánh dấu đã đọc (1 id hoặc tất cả). */
export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });

  const { id, all } = await req.json().catch(() => ({}));
  await db.notification.updateMany({
    where: { userId: session.user.id, ...(all ? {} : { id }) },
    data: { isRead: true },
  });
  return NextResponse.json({ ok: true });
}
