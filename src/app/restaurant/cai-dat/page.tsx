import { requireRestaurantContext } from "@/lib/restaurant-auth";
import { db } from "@/lib/db";
import { SettingsForm } from "@/components/restaurant/settings-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Cài đặt nhà hàng" };

export default async function SettingsPage() {
  const { restaurant } = await requireRestaurantContext();
  if (!restaurant) return null;

  const hours = await db.openingHour.findMany({
    where: { restaurantId: restaurant.id },
    orderBy: { dayOfWeek: "asc" },
    select: { dayOfWeek: true, openTime: true, closeTime: true, isClosed: true },
  });

  return (
    <SettingsForm
      restaurant={{
        name: restaurant.name,
        description: restaurant.description,
        phone: restaurant.phone,
        addressLine: restaurant.addressLine,
        city: restaurant.city,
        baseShippingFee: restaurant.baseShippingFee,
        baseDistanceKm: restaurant.baseDistanceKm,
        perKmFee: restaurant.perKmFee,
        maxRadiusKm: restaurant.maxRadiusKm,
        freeShipThreshold: restaurant.freeShipThreshold,
        minOrder: restaurant.minOrder,
        estimatedPrepMin: restaurant.estimatedPrepMin,
      }}
      hours={hours}
    />
  );
}
