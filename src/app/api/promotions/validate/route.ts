import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { calcCartTotals, type Coupon } from "@/lib/pricing";

/**
 * GET /api/promotions/validate?code=&subtotal=&restaurantId=
 * Kiểm tra mã giảm giá và trả về số tiền giảm dự kiến.
 */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code")?.trim().toUpperCase();
  const subtotal = Number(searchParams.get("subtotal") ?? 0);
  const restaurantId = searchParams.get("restaurantId") ?? undefined;

  if (!code) {
    return NextResponse.json({ valid: false, error: "Thiếu mã giảm giá" }, { status: 400 });
  }

  const promo = await db.promotion.findUnique({ where: { code } });

  if (!promo || !promo.isActive) {
    return NextResponse.json({ valid: false, error: "Mã không tồn tại hoặc đã ngừng" });
  }
  const now = new Date();
  if (promo.startsAt > now || (promo.endsAt && promo.endsAt < now)) {
    return NextResponse.json({ valid: false, error: "Mã đã hết hạn hoặc chưa bắt đầu" });
  }
  if (promo.restaurantId && promo.restaurantId !== restaurantId) {
    return NextResponse.json({ valid: false, error: "Mã không áp dụng cho nhà hàng này" });
  }
  if (promo.usageLimit !== null && promo.usedCount >= promo.usageLimit) {
    return NextResponse.json({ valid: false, error: "Mã đã hết lượt sử dụng" });
  }
  if (subtotal < promo.minOrder) {
    return NextResponse.json({
      valid: false,
      error: `Đơn tối thiểu ${promo.minOrder.toLocaleString("vi-VN")}₫ để dùng mã`,
    });
  }

  const coupon: Coupon = {
    type: promo.type,
    value: promo.value,
    maxDiscount: promo.maxDiscount ?? undefined,
    minOrder: promo.minOrder,
  };
  const { discount } = calcCartTotals([{ unitPrice: subtotal, quantity: 1 }], 0, coupon);

  return NextResponse.json({
    valid: true,
    coupon: {
      code: promo.code,
      type: promo.type,
      value: promo.value,
      maxDiscount: promo.maxDiscount ?? undefined,
      minOrder: promo.minOrder,
    },
    discount,
    title: promo.title,
  });
}
