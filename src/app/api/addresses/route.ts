import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { addressSchema } from "@/lib/validations/order";

/** GET /api/addresses — danh sách địa chỉ của user hiện tại. */
export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });

  const addresses = await db.address.findMany({
    where: { userId: session.user.id },
    orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
  });
  return NextResponse.json({ addresses });
}

/** POST /api/addresses — thêm địa chỉ mới. */
export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });

  const body = await req.json();
  const parsed = addressSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ" },
      { status: 400 }
    );
  }
  const data = parsed.data;

  // Nếu đặt làm mặc định -> bỏ mặc định các địa chỉ khác
  if (data.isDefault) {
    await db.address.updateMany({
      where: { userId: session.user.id },
      data: { isDefault: false },
    });
  }

  // Địa chỉ đầu tiên tự động là mặc định
  const count = await db.address.count({ where: { userId: session.user.id } });

  const address = await db.address.create({
    data: {
      userId: session.user.id,
      label: data.label,
      recipient: data.recipient,
      phone: data.phone,
      line: data.line,
      ward: data.ward || null,
      district: data.district,
      city: data.city,
      note: data.note || null,
      lat: data.lat,
      lng: data.lng,
      isDefault: data.isDefault || count === 0,
    },
  });

  return NextResponse.json({ address }, { status: 201 });
}
