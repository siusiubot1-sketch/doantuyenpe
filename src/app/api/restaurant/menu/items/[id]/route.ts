import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getApiRestaurant } from "@/lib/restaurant-auth";
import { menuItemPatchSchema } from "@/lib/validations/menu";

async function ownItem(itemId: string, restaurantId: string) {
  const it = await db.menuItem.findUnique({ where: { id: itemId } });
  return it && it.restaurantId === restaurantId ? it : null;
}

/**
 * PATCH /api/restaurant/menu/items/[id] — cập nhật món.
 * Có thể chỉ gửi { isAvailable } để bật/tắt còn hàng, hoặc gửi đầy đủ để sửa.
 * Nếu gửi variants/optionGroups -> thay thế toàn bộ.
 */
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const ctx = await getApiRestaurant();
  if (!ctx.ok) return NextResponse.json({ error: ctx.error }, { status: ctx.status });
  if (!(await ownItem(params.id, ctx.restaurant.id)))
    return NextResponse.json({ error: "Không tìm thấy món" }, { status: 404 });

  const parsed = menuItemPatchSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ" }, { status: 400 });
  }
  const d = parsed.data;

  await db.$transaction(async (tx) => {
    await tx.menuItem.update({
      where: { id: params.id },
      data: {
        ...(d.name !== undefined ? { name: d.name } : {}),
        ...(d.description !== undefined ? { description: d.description || null } : {}),
        ...(d.image !== undefined ? { image: d.image || null } : {}),
        ...(d.basePrice !== undefined ? { basePrice: d.basePrice } : {}),
        ...(d.groupId !== undefined ? { groupId: d.groupId || null } : {}),
        ...(d.isAvailable !== undefined ? { isAvailable: d.isAvailable } : {}),
        ...(d.isBestSeller !== undefined ? { isBestSeller: d.isBestSeller } : {}),
      },
    });

    // Thay thế biến thể nếu được gửi
    if (d.variants !== undefined) {
      await tx.itemVariant.deleteMany({ where: { menuItemId: params.id } });
      if (d.variants.length) {
        await tx.itemVariant.createMany({
          data: d.variants.map((v) => ({ ...v, menuItemId: params.id })),
        });
      }
    }

    // Thay thế nhóm topping nếu được gửi
    if (d.optionGroups !== undefined) {
      await tx.itemOptionGroup.deleteMany({ where: { menuItemId: params.id } });
      for (const og of d.optionGroups) {
        await tx.itemOptionGroup.create({
          data: {
            menuItemId: params.id,
            name: og.name,
            minSelect: og.minSelect,
            maxSelect: og.maxSelect,
            options: { create: og.options },
          },
        });
      }
    }
  });

  return NextResponse.json({ ok: true });
}

/** DELETE /api/restaurant/menu/items/[id] — xoá món. */
export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const ctx = await getApiRestaurant();
  if (!ctx.ok) return NextResponse.json({ error: ctx.error }, { status: ctx.status });
  if (!(await ownItem(params.id, ctx.restaurant.id)))
    return NextResponse.json({ error: "Không tìm thấy món" }, { status: 404 });

  await db.menuItem.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
