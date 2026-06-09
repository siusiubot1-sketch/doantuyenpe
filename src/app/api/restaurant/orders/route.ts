import { NextResponse } from "next/server";
import type { OrderStatus } from "@prisma/client";
import { getApiRestaurant } from "@/lib/restaurant-auth";
import { getRestaurantOrders } from "@/lib/queries/restaurant-admin";

/** GET /api/restaurant/orders?status= — đơn của nhà hàng (cho polling realtime). */
export async function GET(req: Request) {
  const ctx = await getApiRestaurant();
  if (!ctx.ok) return NextResponse.json({ error: ctx.error }, { status: ctx.status });

  const status = new URL(req.url).searchParams.get("status") as OrderStatus | null;
  const orders = await getRestaurantOrders(ctx.restaurant.id, status ?? undefined);
  return NextResponse.json({ orders });
}
