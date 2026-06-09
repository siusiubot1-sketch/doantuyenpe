"use client";

import * as React from "react";
import Image from "next/image";
import { Minus, Plus, Flame, Check } from "lucide-react";
import { toast } from "sonner";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { useCart } from "@/lib/store/cart";
import { flyToCart } from "@/lib/fly-to-cart";
import { formatVND, cn } from "@/lib/utils";
import type { MenuItemDetail } from "@/lib/queries/restaurants";

interface RestaurantRef {
  id: string;
  name: string;
  slug: string;
}

/** Một dòng món trong menu nhà hàng — bấm mở sheet chọn biến thể/topping. */
export function MenuItemRow({
  item,
  restaurant,
}: {
  item: MenuItemDetail;
  restaurant: RestaurantRef;
}) {
  const [open, setOpen] = React.useState(false);
  const addBtnRef = React.useRef<HTMLButtonElement>(null);
  const addItem = useCart((s) => s.addItem);

  const hasChoices = item.variants.length > 0 || item.optionGroups.length > 0;
  const soldOut = !item.isAvailable;

  // Thêm nhanh khi món không có lựa chọn
  function quickAdd(e: React.MouseEvent) {
    e.stopPropagation();
    if (soldOut) return;
    if (hasChoices) {
      setOpen(true);
      return;
    }
    const res = addItem({
      menuItemId: item.id,
      restaurantId: restaurant.id,
      restaurantName: restaurant.name,
      restaurantSlug: restaurant.slug,
      name: item.name,
      image: item.image,
      unitPrice: item.basePrice,
      quantity: 1,
      optionNames: [],
    });
    flyToCart(addBtnRef.current, item.image);
    toast.success(res.replaced ? "Đã làm mới giỏ với món mới" : `Đã thêm ${item.name}`);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => !soldOut && setOpen(true)}
        className={cn(
          "group flex w-full items-start gap-3 rounded-2xl p-2 text-left transition-colors hover:bg-accent/60",
          soldOut && "opacity-60"
        )}
      >
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h4 className="line-clamp-1 font-semibold">{item.name}</h4>
            {item.isBestSeller && (
              <Badge variant="warning" className="gap-0.5 px-1.5">
                <Flame className="h-3 w-3" />
              </Badge>
            )}
          </div>
          {item.description && (
            <p className="mt-0.5 line-clamp-2 text-sm text-muted-foreground">{item.description}</p>
          )}
          <p className="mt-1.5 font-bold text-brand">{formatVND(item.basePrice)}</p>
          {soldOut && <span className="text-xs font-medium text-destructive">Tạm hết hàng</span>}
        </div>

        <div className="relative">
          {item.image && (
            <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl">
              <Image src={item.image} alt={item.name} fill sizes="96px" className="object-cover" />
            </div>
          )}
          {!soldOut && (
            <Button
              ref={addBtnRef}
              size="icon"
              variant="default"
              className="absolute -bottom-2 -right-2 h-9 w-9 rounded-full shadow-brand"
              onClick={quickAdd}
              aria-label="Thêm vào giỏ"
            >
              <Plus className="h-4 w-4" />
            </Button>
          )}
        </div>
      </button>

      {hasChoices && (
        <ItemSheet
          item={item}
          restaurant={restaurant}
          open={open}
          onOpenChange={setOpen}
        />
      )}
    </>
  );
}

/** Sheet chi tiết: chọn biến thể (size), topping, số lượng, ghi chú. */
function ItemSheet({
  item,
  restaurant,
  open,
  onOpenChange,
}: {
  item: MenuItemDetail;
  restaurant: RestaurantRef;
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const addItem = useCart((s) => s.addItem);
  const confirmBtnRef = React.useRef<HTMLButtonElement>(null);

  const defaultVariant = item.variants.find((v) => v.isDefault) ?? item.variants[0];
  const [variantId, setVariantId] = React.useState<string | undefined>(defaultVariant?.id);
  const [selected, setSelected] = React.useState<Record<string, string[]>>({});
  const [qty, setQty] = React.useState(1);
  const [note, setNote] = React.useState("");

  // Reset khi mở lại
  React.useEffect(() => {
    if (open) {
      setVariantId(defaultVariant?.id);
      setSelected({});
      setQty(1);
      setNote("");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const variant = item.variants.find((v) => v.id === variantId);

  function toggleOption(groupId: string, optionId: string, maxSelect: number) {
    setSelected((prev) => {
      const cur = prev[groupId] ?? [];
      const has = cur.includes(optionId);
      if (has) return { ...prev, [groupId]: cur.filter((id) => id !== optionId) };
      // maxSelect === 1 -> thay thế (radio); ngược lại thêm nếu chưa vượt giới hạn
      if (maxSelect === 1) return { ...prev, [groupId]: [optionId] };
      if (cur.length >= maxSelect) return prev;
      return { ...prev, [groupId]: [...cur, optionId] };
    });
  }

  // Tính đơn giá
  const optionDelta = item.optionGroups.reduce((sum, g) => {
    const ids = selected[g.id] ?? [];
    return sum + g.options.filter((o) => ids.includes(o.id)).reduce((s, o) => s + o.priceDelta, 0);
  }, 0);
  const unitPrice = item.basePrice + (variant?.priceDelta ?? 0) + optionDelta;

  // Kiểm tra ràng buộc minSelect
  const missingRequired = item.optionGroups.find(
    (g) => g.minSelect > 0 && (selected[g.id]?.length ?? 0) < g.minSelect
  );

  function handleAdd() {
    if (missingRequired) {
      toast.error(`Vui lòng chọn: ${missingRequired.name}`);
      return;
    }
    const optionNames = item.optionGroups.flatMap((g) =>
      g.options.filter((o) => (selected[g.id] ?? []).includes(o.id)).map((o) => o.name)
    );
    const res = addItem({
      menuItemId: item.id,
      restaurantId: restaurant.id,
      restaurantName: restaurant.name,
      restaurantSlug: restaurant.slug,
      name: item.name,
      image: item.image,
      unitPrice,
      quantity: qty,
      variantName: variant?.name,
      optionNames,
      note: note.trim() || undefined,
    });
    flyToCart(confirmBtnRef.current, item.image);
    onOpenChange(false);
    toast.success(res.replaced ? "Đã làm mới giỏ với món mới" : `Đã thêm ${qty} ${item.name}`);
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        className="mx-auto max-h-[92vh] overflow-y-auto p-0 sm:max-w-lg"
      >
        {item.image && (
          <div className="relative aspect-[16/10] w-full overflow-hidden">
            <Image src={item.image} alt={item.name} fill sizes="100vw" className="object-cover" />
          </div>
        )}

        <SheetHeader className="text-left">
          <SheetTitle>{item.name}</SheetTitle>
          {item.description && <SheetDescription>{item.description}</SheetDescription>}
          <p className="pt-1 text-lg font-bold text-brand">{formatVND(item.basePrice)}</p>
        </SheetHeader>

        <div className="space-y-5 px-6 py-2">
          {/* Biến thể (size) */}
          {item.variants.length > 0 && (
            <OptionSection title="Chọn size" required>
              {item.variants.map((v) => (
                <OptionRow
                  key={v.id}
                  label={v.name}
                  delta={v.priceDelta}
                  checked={variantId === v.id}
                  type="radio"
                  onClick={() => setVariantId(v.id)}
                />
              ))}
            </OptionSection>
          )}

          {/* Các nhóm topping/tuỳ chọn */}
          {item.optionGroups.map((g) => (
            <OptionSection
              key={g.id}
              title={g.name}
              required={g.minSelect > 0}
              hint={g.maxSelect > 1 ? `Chọn tối đa ${g.maxSelect}` : undefined}
            >
              {g.options.map((o) => {
                const checked = (selected[g.id] ?? []).includes(o.id);
                return (
                  <OptionRow
                    key={o.id}
                    label={o.name}
                    delta={o.priceDelta}
                    checked={checked}
                    type={g.maxSelect === 1 ? "radio" : "checkbox"}
                    onClick={() => toggleOption(g.id, o.id, g.maxSelect)}
                  />
                );
              })}
            </OptionSection>
          ))}

          <Separator />

          {/* Ghi chú */}
          <div className="space-y-2">
            <p className="text-sm font-semibold">Ghi chú cho nhà hàng</p>
            <Textarea
              placeholder="Vd: ít cay, không hành, thêm tương..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>
        </div>

        <SheetFooter className="flex-row items-center gap-3">
          {/* Bộ đếm số lượng */}
          <div className="flex items-center gap-3 rounded-full border p-1">
            <Button
              size="icon"
              variant="ghost"
              className="h-9 w-9 rounded-full"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              aria-label="Giảm"
            >
              <Minus className="h-4 w-4" />
            </Button>
            <span className="w-5 text-center font-bold">{qty}</span>
            <Button
              size="icon"
              variant="ghost"
              className="h-9 w-9 rounded-full"
              onClick={() => setQty((q) => q + 1)}
              aria-label="Tăng"
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>

          <Button
            ref={confirmBtnRef}
            variant="gradient"
            size="lg"
            className="flex-1"
            onClick={handleAdd}
          >
            Thêm · {formatVND(unitPrice * qty)}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

function OptionSection({
  title,
  required,
  hint,
  children,
}: {
  title: string;
  required?: boolean;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-sm font-bold">
          {title}
          {required && <span className="ml-1 text-brand">*</span>}
        </p>
        {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
      </div>
      <div className="space-y-1.5">{children}</div>
    </div>
  );
}

function OptionRow({
  label,
  delta,
  checked,
  type,
  onClick,
}: {
  label: string;
  delta: number;
  checked: boolean;
  type: "radio" | "checkbox";
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-left text-sm transition-colors",
        checked ? "border-brand bg-brand/5" : "hover:bg-accent/60"
      )}
    >
      <span className="flex items-center gap-2.5">
        <span
          className={cn(
            "grid h-5 w-5 place-items-center border-2 transition-colors",
            type === "radio" ? "rounded-full" : "rounded-md",
            checked ? "border-brand bg-brand text-white" : "border-muted-foreground/40"
          )}
        >
          {checked && <Check className="h-3 w-3" strokeWidth={3} />}
        </span>
        {label}
      </span>
      {delta > 0 && <span className="text-muted-foreground">+{formatVND(delta)}</span>}
    </button>
  );
}
