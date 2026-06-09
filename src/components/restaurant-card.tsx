import Link from "next/link";
import Image from "next/image";
import { Bike, Clock, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { FavoriteButton } from "@/components/favorite-button";
import { isOpenNow, distanceTo, deliveryEtaMin } from "@/lib/restaurant-utils";
import { formatDistance } from "@/lib/utils";

/** Dữ liệu tối thiểu để render card (khớp restaurantCardSelect). */
export interface RestaurantCardData {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  coverImage: string | null;
  logoImage: string | null;
  city: string;
  lat: number;
  lng: number;
  ratingAvg: number;
  ratingCount: number;
  estimatedPrepMin: number;
  freeShipThreshold: number | null;
  category: { name: string; icon: string | null } | null;
  openingHours: { dayOfWeek: number; openTime: string; closeTime: string; isClosed: boolean }[];
}

export function RestaurantCard({ r }: { r: RestaurantCardData }) {
  const open = isOpenNow(r.openingHours);
  const distance = distanceTo(r);
  const eta = deliveryEtaMin(r.estimatedPrepMin, distance);

  return (
    <Link
      href={`/nha-hang/${r.slug}`}
      className="group block overflow-hidden rounded-2xl border bg-card shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-soft-md"
    >
      <div className="relative aspect-[16/10] overflow-hidden">
        <Image
          src={r.coverImage ?? "/placeholder.svg"}
          alt={r.name}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {/* Lớp phủ tối nhẹ dưới đáy */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />

        <div className="absolute left-3 top-3 flex gap-2">
          {r.freeShipThreshold != null && (
            <Badge variant="glass" className="gap-1 text-white">
              <Bike className="h-3 w-3" /> Freeship
            </Badge>
          )}
          {!open && <Badge variant="muted">Đã đóng cửa</Badge>}
        </div>

        <FavoriteButton restaurantId={r.id} className="absolute right-3 top-3" />

        {/* Logo nhà hàng */}
        {r.logoImage && (
          <div className="absolute -bottom-5 left-4 h-12 w-12 overflow-hidden rounded-xl border-2 border-card bg-card shadow-soft">
            <Image src={r.logoImage} alt="" width={48} height={48} className="h-full w-full object-cover" />
          </div>
        )}
      </div>

      <div className="p-4 pt-7">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-1 font-display text-base font-bold">{r.name}</h3>
          <span className="flex shrink-0 items-center gap-0.5 text-sm font-semibold">
            <Star className="h-4 w-4 fill-warning text-warning" />
            {r.ratingAvg.toFixed(1)}
          </span>
        </div>
        <p className="mt-0.5 line-clamp-1 text-sm text-muted-foreground">
          {r.category?.icon} {r.category?.name} · {r.ratingCount} đánh giá
        </p>

        <div className="mt-3 flex items-center gap-3 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <Clock className="h-4 w-4 text-mint" /> {eta} phút
          </span>
          <span className="flex items-center gap-1">
            <Bike className="h-4 w-4 text-brand" /> {formatDistance(distance)}
          </span>
        </div>
      </div>
    </Link>
  );
}
