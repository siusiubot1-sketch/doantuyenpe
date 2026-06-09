"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Minus, Plus, Trash2, ArrowRight, Tag, X, ShoppingCart, Store, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useCart } from "@/lib/store/cart";
import { calcCartTotals } from "@/lib/pricing";
import { formatVND } from "@/lib/utils";

export default function CartPage() {
  const router = useRouter();
  const items = useCart((s) => s.items);
  const coupon = useCart((s) => s.coupon);
  const updateQty = useCart((s) => s.updateQty);
  const removeLine = useCart((s) => s.removeLine);
  const setCoupon = useCart((s) => s.setCoupon);
  const clear = useCart((s) => s.clear);

  const [mounted, setMounted] = React.useState(false);
  const [code, setCode] = React.useState("");
  const [applying, setApplying] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  const restaurant = items[0];
  const lines = items.map((l) => ({ unitPrice: l.unitPrice, quantity: l.quantity }));
  const totals = calcCartTotals(
    lines,
    0,
    coupon
      ? { type: coupon.type, value: coupon.value, maxDiscount: coupon.maxDiscount, minOrder: coupon.minOrder }
      : undefined
  );

  async function applyCoupon(e: React.FormEvent) {
    e.preventDefault();
    if (!code.trim() || !restaurant) return;
    setApplying(true);
    try {
      const res = await fetch(
        `/api/promotions/validate?code=${encodeURIComponent(code)}&subtotal=${totals.subtotal}&restaurantId=${restaurant.restaurantId}`
      );
      const json = await res.json();
      if (!json.valid) {
        toast.error(json.error ?? "Mã không hợp lệ");
        return;
      }
      setCoupon(json.coupon);
      setCode("");
      toast.success(`Áp dụng mã thành công · giảm ${formatVND(json.discount)}`);
    } catch {
      toast.error("Không kiểm tra được mã, thử lại sau");
    } finally {
      setApplying(false);
    }
  }

  if (!mounted) {
    return <div className="container py-20" />;
  }

  if (items.length === 0) {
    return (
      <div className="container flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
        <span className="grid h-20 w-20 place-items-center rounded-3xl bg-muted text-3xl">
          <ShoppingCart className="h-9 w-9 text-muted-foreground" />
        </span>
        <h1 className="mt-5 font-display text-2xl font-extrabold">Giỏ hàng đang trống</h1>
        <p className="mt-2 max-w-sm text-muted-foreground">
          Khám phá các nhà hàng ngon quanh bạn và thêm món yêu thích vào giỏ nhé!
        </p>
        <Button asChild size="lg" variant="gradient" className="mt-6">
          <Link href="/nha-hang">Khám phá nhà hàng</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container max-w-5xl py-8">
      <h1 className="font-display text-3xl font-extrabold tracking-tight">Giỏ hàng</h1>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
        {/* Danh sách món */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Link
              href={`/nha-hang/${restaurant.restaurantSlug}`}
              className="flex items-center gap-2 font-semibold hover:text-brand"
            >
              <Store className="h-4 w-4 text-brand" /> {restaurant.restaurantName}
            </Link>
            <Button variant="ghost" size="sm" className="text-muted-foreground" onClick={clear}>
              <Trash2 className="h-4 w-4" /> Xoá tất cả
            </Button>
          </div>

          <Card>
            <CardContent className="divide-y p-0">
              {items.map((l) => (
                <div key={l.lineId} className="flex gap-3 p-4">
                  {l.image && (
                    <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl">
                      <Image src={l.image} alt={l.name} fill sizes="80px" className="object-cover" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between gap-2">
                      <h3 className="font-semibold">{l.name}</h3>
                      <button
                        onClick={() => removeLine(l.lineId)}
                        className="text-muted-foreground transition-colors hover:text-destructive"
                        aria-label="Xoá món"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    {(l.variantName || l.optionNames.length > 0) && (
                      <p className="mt-0.5 text-sm text-muted-foreground">
                        {[l.variantName, ...l.optionNames].filter(Boolean).join(" · ")}
                      </p>
                    )}
                    {l.note && <p className="mt-0.5 text-xs italic text-muted-foreground">“{l.note}”</p>}

                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center gap-2 rounded-full border p-0.5">
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8 rounded-full"
                          onClick={() => updateQty(l.lineId, l.quantity - 1)}
                          aria-label="Giảm"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </Button>
                        <span className="w-5 text-center text-sm font-bold">{l.quantity}</span>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8 rounded-full"
                          onClick={() => updateQty(l.lineId, l.quantity + 1)}
                          aria-label="Tăng"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                      <span className="font-bold text-brand">{formatVND(l.unitPrice * l.quantity)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Button asChild variant="outline">
            <Link href={`/nha-hang/${restaurant.restaurantSlug}`}>
              <Plus className="h-4 w-4" /> Thêm món khác
            </Link>
          </Button>
        </div>

        {/* Tóm tắt thanh toán */}
        <div className="space-y-4 lg:sticky lg:top-24 lg:h-fit">
          {/* Mã giảm giá */}
          <Card>
            <CardContent className="p-4">
              {coupon ? (
                <div className="flex items-center justify-between rounded-xl bg-mint/10 p-3">
                  <span className="flex items-center gap-2 text-sm font-semibold text-mint-700 dark:text-mint-300">
                    <Tag className="h-4 w-4" /> {coupon.code}
                  </span>
                  <button onClick={() => setCoupon(null)} aria-label="Bỏ mã">
                    <X className="h-4 w-4 text-muted-foreground" />
                  </button>
                </div>
              ) : (
                <form onSubmit={applyCoupon} className="flex gap-2">
                  <Input
                    placeholder="Nhập mã giảm giá"
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    className="h-10"
                  />
                  <Button type="submit" variant="secondary" disabled={applying}>
                    {applying ? <Loader2 className="h-4 w-4 animate-spin" /> : "Áp dụng"}
                  </Button>
                </form>
              )}
              <p className="mt-2 text-xs text-muted-foreground">Thử mã: NGON30, FREESHIP, TRASUA15</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="space-y-3 p-5">
              <h3 className="font-display text-lg font-bold">Tóm tắt</h3>
              <Row label="Tạm tính" value={formatVND(totals.subtotal)} />
              {totals.discount > 0 && (
                <Row label="Giảm giá" value={`- ${formatVND(totals.discount)}`} accent />
              )}
              <Row label="Phí giao hàng" value="Tính ở bước sau" muted />
              <Separator />
              <div className="flex items-center justify-between">
                <span className="font-bold">Tổng cộng</span>
                <span className="font-display text-xl font-extrabold text-brand">
                  {formatVND(totals.total)}
                </span>
              </div>
              <Button
                size="lg"
                variant="gradient"
                className="w-full"
                onClick={() => router.push("/checkout")}
              >
                Tiến hành đặt hàng <ArrowRight className="h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Row({
  label,
  value,
  muted,
  accent,
}: {
  label: string;
  value: string;
  muted?: boolean;
  accent?: boolean;
}) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className={accent ? "font-semibold text-mint-600" : muted ? "text-muted-foreground" : "font-medium"}>
        {value}
      </span>
    </div>
  );
}
