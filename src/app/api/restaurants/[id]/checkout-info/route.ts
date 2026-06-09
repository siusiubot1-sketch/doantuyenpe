import { NextResponse } from "next/server";
import { db } from "@/lib/db";

/**
 * GET /api/restaurants/[id]/checkout-info
 * Trả về cấu hình giao hàng + toạ độ nhà hàng để client tính phí ship.
 */
export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const r = await db.restaurant.findUnique({
    where: { id: params.id },
    select: {
      id: true,
      name: true,
      lat: true,
      lng: true,
      status: true,
      baseShippingFee: true,
      baseDistanceKm: true,
      perKmFee: true,
      maxRadiusKm: true,
      freeShipThreshold: true,
      minOrder: true,
      estimatedPrepMin: true,
    },
  });

  if (!r) return NextResponse.json({ error: "Không tìm thấy nhà hàng" }, { status: 404 });
  return NextResponse.json({ restaurant: r });
}
