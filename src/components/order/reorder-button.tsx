"use client";

import { useRouter } from "next/navigation";
import { RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useCart, type CartLineItem } from "@/lib/store/cart";

interface ReorderItem {
  menuItemId: string;
  name: string;
  unitPrice: number;
  quantity: number;
  image?: string | null;
  selections?: { variant?: string; options?: string[] } | null;
  note?: string | null;
}

/** Đặt lại nhanh — nạp toàn bộ món của đơn cũ vào giỏ rồi tới giỏ hàng. */
export function ReorderButton({
  restaurant,
  items,
}: {
  restaurant: { id: string; name: string; slug: string };
  items: ReorderItem[];
}) {
  const router = useRouter();
  const addItem = useCart((s) => s.addItem);

  function reorder() {
    items.forEach((it) => {
      const line: Omit<CartLineItem, "lineId"> = {
        menuItemId: it.menuItemId,
        restaurantId: restaurant.id,
        restaurantName: restaurant.name,
        restaurantSlug: restaurant.slug,
        name: it.name,
        image: it.image ?? undefined,
        unitPrice: it.unitPrice,
        quantity: it.quantity,
        variantName: it.selections?.variant,
        optionNames: it.selections?.options ?? [],
        note: it.note ?? undefined,
      };
      addItem(line);
    });
    toast.success("Đã thêm các món vào giỏ");
    router.push("/gio-hang");
  }

  return (
    <Button variant="gradient" className="flex-1" onClick={reorder}>
      <RotateCcw className="h-4 w-4" /> Đặt lại
    </Button>
  );
}
