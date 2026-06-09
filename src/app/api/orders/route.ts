import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { createOrderSchema } from "@/lib/validations/order";
import {
  calcShippingFee,
  calcCartTotals,
  haversineKm,
  type ShippingConfig,
  type Coupon,
  type CartLine,
} from "@/lib/pricing";
import { getPaymentProvider } from "@/lib/payments";

/** Sinh mã đơn ngắn gọn dạng TF-XXXXX. */
function genOrderCode(): string {
  const s = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `TF-${s}`;
}

/**
 * POST /api/orders — tạo đơn hàng.
 * Server LÀ NGUỒN TIN CẬY: tự tính lại phí ship, mã giảm giá và tổng tiền,
 * không tin tuyệt đối số liệu client gửi lên.
 */
export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Vui lòng đăng nhập" }, { status: 401 });

  const parsed = createOrderSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ" },
      { status: 400 }
    );
  }
  const input = parsed.data;

  // 1) Nhà hàng
  const restaurant = await db.restaurant.findUnique({ where: { id: input.restaurantId } });
  if (!restaurant || restaurant.status !== "ACTIVE") {
    return NextResponse.json({ error: "Nhà hàng không khả dụng" }, { status: 400 });
  }

  // 2) Địa chỉ (phải thuộc về user)
  const address = await db.address.findFirst({
    where: { id: input.addressId, userId: session.user.id },
  });
  if (!address) return NextResponse.json({ error: "Địa chỉ không hợp lệ" }, { status: 400 });

  // 3) Món — kiểm tra thuộc nhà hàng & còn bán; chống sửa giá thấp
  const menuItems = await db.menuItem.findMany({
    where: { id: { in: input.items.map((i) => i.menuItemId) }, restaurantId: restaurant.id },
  });
  const itemMap = new Map(menuItems.map((m) => [m.id, m]));

  const lines: CartLine[] = [];
  for (const it of input.items) {
    const m = itemMap.get(it.menuItemId);
    if (!m || !m.isAvailable) {
      return NextResponse.json({ error: `Món "${it.name}" đã hết hoặc không tồn tại` }, { status: 400 });
    }
    if (it.unitPrice < m.basePrice) {
      return NextResponse.json({ error: "Giá món không hợp lệ" }, { status: 400 });
    }
    lines.push({ unitPrice: it.unitPrice, quantity: it.quantity });
  }

  // 4) Phí ship theo khoảng cách thực tế
  const distanceKm = haversineKm(
    { lat: address.lat, lng: address.lng },
    { lat: restaurant.lat, lng: restaurant.lng }
  );
  const shipConfig: ShippingConfig = {
    baseFee: restaurant.baseShippingFee,
    baseDistanceKm: restaurant.baseDistanceKm,
    perKmFee: restaurant.perKmFee,
    maxRadiusKm: restaurant.maxRadiusKm,
    freeShipThreshold: restaurant.freeShipThreshold ?? undefined,
  };
  const subtotalPre = lines.reduce((s, l) => s + l.unitPrice * l.quantity, 0);
  const shipping = calcShippingFee(distanceKm, shipConfig, subtotalPre);
  if (!shipping.deliverable) {
    return NextResponse.json(
      { error: "Địa chỉ nằm ngoài bán kính giao hàng của nhà hàng" },
      { status: 400 }
    );
  }
  if (subtotalPre < restaurant.minOrder) {
    return NextResponse.json(
      { error: `Đơn tối thiểu ${restaurant.minOrder.toLocaleString("vi-VN")}₫` },
      { status: 400 }
    );
  }

  // 5) Mã giảm giá (xác thực lại từ DB)
  let coupon: Coupon | undefined;
  let promoId: string | undefined;
  if (input.couponCode) {
    const promo = await db.promotion.findUnique({
      where: { code: input.couponCode.toUpperCase() },
    });
    const now = new Date();
    const ok =
      promo &&
      promo.isActive &&
      promo.startsAt <= now &&
      (!promo.endsAt || promo.endsAt >= now) &&
      (!promo.restaurantId || promo.restaurantId === restaurant.id) &&
      (promo.usageLimit === null || promo.usedCount < promo.usageLimit) &&
      subtotalPre >= promo.minOrder;
    if (ok && promo) {
      coupon = {
        type: promo.type,
        value: promo.value,
        maxDiscount: promo.maxDiscount ?? undefined,
        minOrder: promo.minOrder,
      };
      promoId = promo.id;
    }
  }

  // 6) Tổng tiền cuối cùng
  const totals = calcCartTotals(lines, shipping.fee, coupon);

  // 7) Tạo đơn trong transaction
  const order = await db.$transaction(async (tx) => {
    const created = await tx.order.create({
      data: {
        code: genOrderCode(),
        userId: session.user.id,
        restaurantId: restaurant.id,
        addressId: address.id,
        status: "PENDING",
        subtotal: totals.subtotal,
        discount: totals.discount,
        shippingFee: totals.shippingFee,
        total: totals.total,
        distanceKm,
        couponCode: coupon ? input.couponCode?.toUpperCase() : null,
        paymentMethod: input.paymentMethod,
        driverNote: input.driverNote || null,
        scheduledFor: input.scheduledFor ? new Date(input.scheduledFor) : null,
        estimatedReadyAt: new Date(Date.now() + restaurant.estimatedPrepMin * 60_000),
        items: {
          create: input.items.map((it) => ({
            menuItemId: it.menuItemId,
            name: it.name,
            unitPrice: it.unitPrice,
            quantity: it.quantity,
            note: it.note || null,
            selections:
              it.variantName || it.optionNames.length
                ? { variant: it.variantName, options: it.optionNames }
                : undefined,
          })),
        },
        statusHistory: { create: { status: "PENDING", note: "Đơn hàng được tạo" } },
        payment: {
          create: {
            method: input.paymentMethod,
            status: "PENDING",
            amount: totals.total,
          },
        },
      },
    });

    // Cập nhật số lượng đã bán + lượt dùng mã
    for (const it of input.items) {
      await tx.menuItem.update({
        where: { id: it.menuItemId },
        data: { soldCount: { increment: it.quantity } },
      });
    }
    if (promoId) {
      await tx.promotion.update({ where: { id: promoId }, data: { usedCount: { increment: 1 } } });
    }

    // Thông báo cho khách
    await tx.notification.create({
      data: {
        userId: session.user.id,
        type: "ORDER_UPDATE",
        title: `Đã đặt đơn ${created.code}`,
        body: "Nhà hàng đang xác nhận đơn của bạn.",
        link: `/don-hang/${created.id}`,
      },
    });

    return created;
  });

  // 8) Thanh toán
  const provider = getPaymentProvider(input.paymentMethod);
  if (input.paymentMethod !== "COD") {
    if (!provider.isConfigured()) {
      // Cổng chưa cấu hình -> vẫn giữ đơn nhưng báo để khách chọn COD
      return NextResponse.json({
        orderId: order.id,
        code: order.code,
        warning: `Cổng ${input.paymentMethod} chưa được cấu hình trên máy chủ. Đơn đã tạo ở trạng thái chờ thanh toán.`,
      });
    }
    const origin = new URL(req.url).origin;
    try {
      const result = await provider.createCheckout({
        order: { id: order.id, code: order.code, total: order.total },
        customerEmail: session.user.email,
        successUrl: `${origin}/don-hang/${order.id}?paid=1`,
        cancelUrl: `${origin}/don-hang/${order.id}?canceled=1`,
      });
      if (result.providerRef) {
        await db.payment.update({
          where: { orderId: order.id },
          data: { providerRef: result.providerRef },
        });
      }
      return NextResponse.json({ orderId: order.id, code: order.code, redirectUrl: result.redirectUrl });
    } catch (e) {
      return NextResponse.json({
        orderId: order.id,
        code: order.code,
        warning: e instanceof Error ? e.message : "Không khởi tạo được thanh toán",
      });
    }
  }

  return NextResponse.json({ orderId: order.id, code: order.code });
}
