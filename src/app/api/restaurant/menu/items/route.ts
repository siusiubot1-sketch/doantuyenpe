import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getApiRestaurant } from "@/lib/restaurant-auth";
import { menuItemSchema } from "@/lib/validations/menu";

/** POST /api/restaurant/menu/items — tạo món mới (kèm biến thể + topping). */
export async function POST(req: Request) {
  const ctx = await getApiRestaurant();
  if (!ctx.ok) return NextResponse.json({ error: ctx.error }, { status: ctx.status });

  const parsed = menuItemSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ" }, { status: 400 });
  }
  const d = parsed.data;

  // Nhóm (nếu có) phải thuộc nhà hàng
  if (d.groupId) {
    const g = await db.menuGroup.findUnique({ where: { id: d.groupId } });
    if (!g || g.restaurantId !== ctx.restaurant.id) {
      return NextResponse.json({ error: "Nhóm món không hợp lệ" }, { status: 400 });
    }
  }

  const item = await db.menuItem.create({
    data: {
      restaurantId: ctx.restaurant.id,
      groupId: d.groupId ?? null,
      name: d.name,
      description: d.description || null,
      image: d.image || null,
      basePrice: d.basePrice,
      isAvailable: d.isAvailable,
      isBestSeller: d.isBestSeller,
      variants: { create: d.variants },
      optionGroups: {
        create: d.optionGroups.map((og) => ({
          name: og.name,
          minSelect: og.minSelect,
          maxSelect: og.maxSelect,
          options: { create: og.options },
        })),
      },
    },
  });

  return NextResponse.json({ item }, { status: 201 });
}
