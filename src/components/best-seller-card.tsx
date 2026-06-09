import Link from "next/link";
import Image from "next/image";
import { Flame } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatVND, formatCompact } from "@/lib/utils";
import type { BestSellerItem } from "@/lib/queries/restaurants";

/** Card món bán chạy (trang chủ) — bấm vào mở trang nhà hàng. */
export function BestSellerCard({ item }: { item: BestSellerItem }) {
  return (
    <Link
      href={`/nha-hang/${item.restaurant.slug}`}
      className="group block overflow-hidden rounded-2xl border bg-card shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-soft-md"
    >
      <div className="relative aspect-square overflow-hidden">
        <Image
          src={item.image ?? "/placeholder.svg"}
          alt={item.name}
          fill
          sizes="(max-width: 768px) 50vw, 25vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {item.isBestSeller && (
          <Badge variant="glass" className="absolute left-2 top-2 gap-1 text-brand">
            <Flame className="h-3 w-3" /> Bán chạy
          </Badge>
        )}
      </div>
      <div className="p-3">
        <h3 className="line-clamp-1 text-sm font-bold">{item.name}</h3>
        <p className="line-clamp-1 text-xs text-muted-foreground">{item.restaurant.name}</p>
        <div className="mt-2 flex items-center justify-between">
          <span className="font-bold text-brand">{formatVND(item.basePrice)}</span>
          <span className="text-xs text-muted-foreground">Đã bán {formatCompact(item.soldCount)}</span>
        </div>
      </div>
    </Link>
  );
}
