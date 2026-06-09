"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  MapPin, Plus, Check, Banknote, CreditCard, Wallet, Clock,
  Loader2, ChevronLeft, ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { AddressForm } from "@/components/checkout/address-form";
import { useCart } from "@/lib/store/cart";
import { calcCartTotals, calcShippingFee, type ShippingConfig } from "@/lib/pricing";
import { distanceTo } from "@/lib/restaurant-utils";
import { formatVND, formatDistance, cn } from "@/lib/utils";

interface Address {
  id: string; label: string; recipient: string; phone: string;
  line: string; ward: string | null; district: string; city: string;
  note: string | null; lat: number; lng: number; isDefault: boolean;
}
interface CheckoutInfo {
  id: string; name: string; lat: number; lng: number;
  baseShippingFee: number; baseDistanceKm: number; perKmFee: number;
  maxRadiusKm: number; freeShipThreshold: number | null; minOrder: number;
}

const PAYMENTS = [
  { method: "COD", label: "Tiền mặt khi nhận hàng", icon: Banknote, hint: "Thanh toán cho tài xế" },
  { method: "STRIPE", label: "Thẻ quốc tế (Stripe)", icon: CreditCard, hint: "Visa/Mastercard" },
  { method: "MOMO", label: "Ví MoMo", icon: Wallet, hint: "Cần cấu hình" },
  { method: "VNPAY", label: "VNPay", icon: Wallet, hint: "Cần cấu hình" },
  { method: "ZALOPAY", label: "ZaloPay", icon: Wallet, hint: "Cần cấu hình" },
] as const;

export default function CheckoutPage() {
  const router = useRouter();
  const items = useCart((s) => s.items);
  const coupon = useCart((s) => s.coupon);
  const clear = useCart((s) => s.clear);

  const [mounted, setMounted] = React.useState(false);
  const [addresses, setAddresses] = React.useState<Address[]>([]);
  const [addrId, setAddrId] = React.useState<string>("");
  const [info, setInfo] = React.useState<CheckoutInfo | null>(null);
  const [payment, setPayment] = React.useState<(typeof PAYMENTS)[number]["method"]>("COD");
  const [driverNote, setDriverNote] = React.useState("");
  const [schedule, setSchedule] = React.useState("");
  const [showAddr, setShowAddr] = React.useState(false);
  const [placing, setPlacing] = React.useState(false);

  const restaurantId = items[0]?.restaurantId;

  React.useEffect(() => setMounted(true), []);

  // Tải địa chỉ + cấu hình giao hàng của nhà hàng
  React.useEffect(() => {
    if (!restaurantId) return;
    fetch("/api/addresses")
      .then((r) => r.json())
      .then((d) => {
        const list: Address[] = d.addresses ?? [];
        setAddresses(list);
        setAddrId((cur) => cur || list.find((a) => a.isDefault)?.id || list[0]?.id || "");
      })
      .catch(() => {});
    fetch(`/api/restaurants/${restaurantId}/checkout-info`)
      .then((r) => r.json())
      .then((d) => setInfo(d.restaurant ?? null))
      .catch(() => {});
  }, [restaurantId]);

  const selectedAddress = addresses.find((a) => a.id === addrId);

  // Tính phí ship theo địa chỉ đã chọn
  const lines = items.map((l) => ({ unitPrice: l.unitPrice, quantity: l.quantity }));
  const subtotal = lines.reduce((s, l) => s + l.unitPrice * l.quantity, 0);

  let distanceKm = 0;
  let shippingFee = 0;
  let deliverable = true;
  if (info && selectedAddress) {
    const config: ShippingConfig = {
      baseFee: info.baseShippingFee, baseDistanceKm: info.baseDistanceKm,
      perKmFee: info.perKmFee, maxRadiusKm: info.maxRadiusKm,
      freeShipThreshold: info.freeShipThreshold ?? undefined,
    };
    const ship = calcShippingFee(
      distanceTo({ lat: info.lat, lng: info.lng }, { lat: selectedAddress.lat, lng: selectedAddress.lng }),
      config,
      subtotal
    );
    distanceKm = ship.distanceKm;
    shippingFee = ship.fee;
    deliverable = ship.deliverable;
  }

  const totals = calcCartTotals(
    lines,
    shippingFee,
    coupon ? { type: coupon.type, value: coupon.value, maxDiscount: coupon.maxDiscount, minOrder: coupon.minOrder } : undefined
  );

  async function placeOrder() {
    if (!selectedAddress) return toast.error("Vui lòng chọn địa chỉ giao hàng");
    if (!deliverable) return toast.error("Địa chỉ ngoài bán kính giao của nhà hàng");
    if (info && subtotal < info.minOrder) {
      return toast.error(`Đơn tối thiểu ${formatVND(info.minOrder)}`);
    }
    setPlacing(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          restaurantId,
          addressId: addrId,
          paymentMethod: payment,
          couponCode: coupon?.code,
          driverNote: driverNote || undefined,
          scheduledFor: schedule ? new Date(schedule).toISOString() : undefined,
          items: items.map((l) => ({
            menuItemId: l.menuItemId,
            name: l.name,
            unitPrice: l.unitPrice,
            quantity: l.quantity,
            variantName: l.variantName,
            optionNames: l.optionNames,
            note: l.note,
          })),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error ?? "Đặt hàng thất bại");
        return;
      }
      clear();
      if (json.warning) toast.warning(json.warning);
      if (json.redirectUrl) {
        window.location.href = json.redirectUrl; // chuyển tới cổng thanh toán
        return;
      }
      toast.success(`Đặt hàng thành công · ${json.code}`);
      router.push(`/don-hang/${json.orderId}`);
    } catch {
      toast.error("Có lỗi xảy ra, thử lại sau");
    } finally {
      setPlacing(false);
    }
  }

  if (!mounted) return <div className="container py-20" />;

  if (items.length === 0) {
    return (
      <div className="container flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
        <h1 className="font-display text-2xl font-extrabold">Chưa có món để thanh toán</h1>
        <Button asChild variant="gradient" className="mt-5">
          <Link href="/nha-hang">Khám phá nhà hàng</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container max-w-5xl py-8">
      <Link href="/gio-hang" className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-brand">
        <ChevronLeft className="h-4 w-4" /> Quay lại giỏ hàng
      </Link>
      <h1 className="font-display text-3xl font-extrabold tracking-tight">Thanh toán</h1>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-5">
          {/* Địa chỉ giao */}
          <Section title="Địa chỉ giao hàng" icon={<MapPin className="h-5 w-5 text-brand" />}>
            {addresses.length === 0 ? (
              <p className="text-sm text-muted-foreground">Bạn chưa có địa chỉ. Hãy thêm địa chỉ giao hàng.</p>
            ) : (
              <div className="space-y-2">
                {addresses.map((a) => (
                  <button
                    key={a.id}
                    onClick={() => setAddrId(a.id)}
                    className={cn(
                      "flex w-full items-start gap-3 rounded-xl border p-3 text-left transition-colors",
                      addrId === a.id ? "border-brand bg-brand/5" : "hover:bg-accent/60"
                    )}
                  >
                    <span className={cn("mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border-2", addrId === a.id ? "border-brand bg-brand text-white" : "border-muted-foreground/40")}>
                      {addrId === a.id && <Check className="h-3 w-3" strokeWidth={3} />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="font-semibold">{a.recipient}</span>
                        <span className="text-sm text-muted-foreground">{a.phone}</span>
                        {a.isDefault && <Badge variant="secondary" className="text-[10px]">Mặc định</Badge>}
                      </span>
                      <span className="block text-sm text-muted-foreground">
                        {a.line}, {a.ward ? `${a.ward}, ` : ""}{a.district}, {a.city}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            )}
            <Button variant="outline" size="sm" className="mt-3" onClick={() => setShowAddr(true)}>
              <Plus className="h-4 w-4" /> Thêm địa chỉ mới
            </Button>
          </Section>

          {/* Thời gian giao */}
          <Section title="Thời gian giao" icon={<Clock className="h-5 w-5 text-mint" />}>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSchedule("")}
                className={cn("rounded-xl border px-4 py-2 text-sm font-medium", !schedule ? "border-brand bg-brand/5" : "hover:bg-accent")}
              >
                Giao ngay (~{info ? Math.round(info.baseDistanceKm * 3 + 20) : 30} phút)
              </button>
              <input
                type="datetime-local"
                value={schedule}
                onChange={(e) => setSchedule(e.target.value)}
                className="rounded-xl border bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
          </Section>

          {/* Phương thức thanh toán */}
          <Section title="Phương thức thanh toán" icon={<ShieldCheck className="h-5 w-5 text-brand" />}>
            <div className="space-y-2">
              {PAYMENTS.map((p) => (
                <button
                  key={p.method}
                  onClick={() => setPayment(p.method)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-colors",
                    payment === p.method ? "border-brand bg-brand/5" : "hover:bg-accent/60"
                  )}
                >
                  <span className="grid h-9 w-9 place-items-center rounded-lg bg-muted"><p.icon className="h-4 w-4" /></span>
                  <span className="flex-1">
                    <span className="block text-sm font-semibold">{p.label}</span>
                    <span className="block text-xs text-muted-foreground">{p.hint}</span>
                  </span>
                  <span className={cn("grid h-5 w-5 place-items-center rounded-full border-2", payment === p.method ? "border-brand bg-brand text-white" : "border-muted-foreground/40")}>
                    {payment === p.method && <Check className="h-3 w-3" strokeWidth={3} />}
                  </span>
                </button>
              ))}
            </div>
          </Section>

          {/* Ghi chú tài xế */}
          <Section title="Ghi chú cho tài xế">
            <Textarea
              placeholder="Vd: giao tận cửa, gọi điện trước..."
              value={driverNote}
              onChange={(e) => setDriverNote(e.target.value)}
            />
          </Section>
        </div>

        {/* Tóm tắt đơn */}
        <div className="space-y-4 lg:sticky lg:top-24 lg:h-fit">
          <Card>
            <CardContent className="space-y-3 p-5">
              <h3 className="font-display text-lg font-bold">Đơn của bạn</h3>
              <div className="max-h-44 space-y-2 overflow-y-auto">
                {items.map((l) => (
                  <div key={l.lineId} className="flex justify-between gap-2 text-sm">
                    <span className="min-w-0">
                      <span className="font-medium">{l.quantity}× {l.name}</span>
                      {(l.variantName || l.optionNames.length > 0) && (
                        <span className="block truncate text-xs text-muted-foreground">
                          {[l.variantName, ...l.optionNames].filter(Boolean).join(" · ")}
                        </span>
                      )}
                    </span>
                    <span className="shrink-0">{formatVND(l.unitPrice * l.quantity)}</span>
                  </div>
                ))}
              </div>
              <Separator />
              <Row label="Tạm tính" value={formatVND(totals.subtotal)} />
              {totals.discount > 0 && <Row label={`Giảm giá (${coupon?.code})`} value={`- ${formatVND(totals.discount)}`} accent />}
              <Row
                label={selectedAddress ? `Phí ship · ${formatDistance(distanceKm)}` : "Phí giao hàng"}
                value={!selectedAddress ? "—" : shippingFee === 0 ? "Miễn phí" : formatVND(shippingFee)}
              />
              {!deliverable && selectedAddress && (
                <p className="text-xs font-medium text-destructive">Ngoài bán kính giao hàng của nhà hàng.</p>
              )}
              <Separator />
              <div className="flex items-center justify-between">
                <span className="font-bold">Tổng cộng</span>
                <span className="font-display text-xl font-extrabold text-brand">{formatVND(totals.total)}</span>
              </div>
              <Button
                size="lg"
                variant="gradient"
                className="w-full"
                onClick={placeOrder}
                disabled={placing || !selectedAddress || !deliverable}
              >
                {placing && <Loader2 className="h-4 w-4 animate-spin" />}
                Đặt hàng · {formatVND(totals.total)}
              </Button>
              <p className="text-center text-xs text-muted-foreground">
                Bằng việc đặt hàng, bạn đồng ý với điều khoản của Tuyên Food.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Sheet thêm địa chỉ */}
      <Sheet open={showAddr} onOpenChange={setShowAddr}>
        <SheetContent side="bottom" className="mx-auto max-h-[92vh] overflow-y-auto sm:max-w-lg">
          <SheetHeader className="text-left">
            <SheetTitle>Thêm địa chỉ giao hàng</SheetTitle>
          </SheetHeader>
          <div className="px-6 pb-6">
            {info && (
              <AddressForm
                restaurant={{ lat: info.lat, lng: info.lng, name: info.name }}
                onCreated={(a: Address) => {
                  setAddresses((prev) => [a, ...prev.filter((x) => x.id !== a.id)]);
                  setAddrId(a.id);
                  setShowAddr(false);
                }}
                onCancel={() => setShowAddr(false)}
              />
            )}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}

function Section({ title, icon, children }: { title: string; icon?: React.ReactNode; children: React.ReactNode }) {
  return (
    <Card>
      <CardContent className="p-5">
        <h3 className="mb-3 flex items-center gap-2 font-display text-lg font-bold">{icon} {title}</h3>
        {children}
      </CardContent>
    </Card>
  );
}

function Row({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className={accent ? "font-semibold text-mint-600" : "font-medium"}>{value}</span>
    </div>
  );
}
