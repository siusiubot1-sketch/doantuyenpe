import { NextResponse } from "next/server";
import Stripe from "stripe";
import { db } from "@/lib/db";

/**
 * POST /api/webhooks/stripe — nhận sự kiện từ Stripe để cập nhật trạng thái thanh toán.
 * Cấu hình endpoint này trong Stripe Dashboard và đặt STRIPE_WEBHOOK_SECRET.
 */
export async function POST(req: Request) {
  const key = process.env.STRIPE_SECRET_KEY;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!key || !webhookSecret) {
    return NextResponse.json({ error: "Stripe chưa cấu hình" }, { status: 400 });
  }

  const stripe = new Stripe(key);
  const sig = req.headers.get("stripe-signature");
  const body = await req.text();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, sig ?? "", webhookSecret);
  } catch (err) {
    return NextResponse.json(
      { error: `Chữ ký không hợp lệ: ${err instanceof Error ? err.message : ""}` },
      { status: 400 }
    );
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const orderId = session.metadata?.orderId;
    if (orderId) {
      await db.$transaction([
        db.payment.update({
          where: { orderId },
          data: { status: "PAID", paidAt: new Date(), providerRef: session.id },
        }),
        db.order.update({
          where: { id: orderId },
          data: {
            status: "CONFIRMED",
            statusHistory: { create: { status: "CONFIRMED", note: "Đã thanh toán online" } },
          },
        }),
      ]);
    }
  }

  return NextResponse.json({ received: true });
}
