"use client";

import * as React from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { ChevronDown, SlidersHorizontal, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
}

const SORTS = [
  { key: "rating", label: "Đánh giá cao" },
  { key: "distance", label: "Gần nhất" },
  { key: "popular", label: "Phổ biến" },
  { key: "price", label: "Đơn tối thiểu thấp" },
] as const;

/** Thanh lọc nhà hàng — đồng bộ trạng thái qua URL searchParams. */
export function RestaurantFilterBar({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const activeCat = params.get("danh-muc") ?? "";
  const activeSort = params.get("sapxep") ?? "rating";
  const openNow = params.get("mo") === "1";

  /** Cập nhật 1 tham số rồi điều hướng (giữ các tham số khác). */
  const setParam = React.useCallback(
    (key: string, value: string | null) => {
      const next = new URLSearchParams(params.toString());
      if (value === null || value === "") next.delete(key);
      else next.set(key, value);
      router.push(`${pathname}?${next.toString()}`, { scroll: false });
    },
    [params, pathname, router]
  );

  const sortLabel = SORTS.find((s) => s.key === activeSort)?.label ?? "Sắp xếp";

  return (
    <div className="space-y-4">
      {/* Hàng điều khiển: sắp xếp + đang mở */}
      <div className="flex flex-wrap items-center gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="gap-1.5">
              <SlidersHorizontal className="h-4 w-4" />
              {sortLabel}
              <ChevronDown className="h-4 w-4 opacity-60" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            {SORTS.map((s) => (
              <DropdownMenuItem key={s.key} onClick={() => setParam("sapxep", s.key)}>
                <span className="flex-1">{s.label}</span>
                {activeSort === s.key && <Check className="h-4 w-4 text-brand" />}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <Button
          variant={openNow ? "default" : "outline"}
          size="sm"
          onClick={() => setParam("mo", openNow ? null : "1")}
        >
          <span className={cn("mr-1.5 h-2 w-2 rounded-full", openNow ? "bg-white" : "bg-mint")} />
          Đang mở cửa
        </Button>

        {(activeCat || openNow || activeSort !== "rating") && (
          <Button
            variant="ghost"
            size="sm"
            className="text-muted-foreground"
            onClick={() => router.push(pathname, { scroll: false })}
          >
            Xoá lọc
          </Button>
        )}
      </div>

      {/* Chip danh mục cuộn ngang */}
      <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1">
        <CategoryChip
          label="Tất cả"
          icon="🍽️"
          active={!activeCat}
          onClick={() => setParam("danh-muc", null)}
        />
        {categories.map((c) => (
          <CategoryChip
            key={c.id}
            label={c.name}
            icon={c.icon ?? ""}
            active={activeCat === c.slug}
            onClick={() => setParam("danh-muc", c.slug)}
          />
        ))}
      </div>
    </div>
  );
}

function CategoryChip({
  label,
  icon,
  active,
  onClick,
}: {
  label: string;
  icon: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-medium transition-colors",
        active ? "border-brand bg-brand text-brand-foreground shadow-brand" : "bg-card hover:bg-accent"
      )}
    >
      <span>{icon}</span>
      {label}
    </button>
  );
}
