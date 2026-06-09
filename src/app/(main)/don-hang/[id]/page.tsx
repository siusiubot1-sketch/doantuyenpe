import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { MapPin, Store, CheckCircle2, Info } from "lucide-react";
import { requireUser } from "@/lib/session";
import { getOrderById } from "@/lib/queries/orders";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { OrderTracking } from "@/components/order/order-tracking";
import { ReviewForm } from "@/components/order/review-form";
import { ReorderButton } from "@/components/order/reorder-button";
import { ORDER_STATUS_META } from "@/lib/order-status";
import { formatVND, cn } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Chi tiết đơn hàng" };

const PAYMENT_LABEL: Record<string, string> = {
  COD: "Tiền mặt (COD)", STRIPE: "Thẻ Stripe", MOMO: "MoMo", VNPAY: "VNPay", ZALOPAY: "ZaloPay",
};

export default async function OrderDetailPage({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams: { paid?: string; canceled?: string };
}) {
  const user = await requireUser(`/don-hang/${params.id}`);
  const order = await getOrderById(params.id, user.id).catch(() => null);
  if (!order) notFound();

  const meta = ORDER_STATUS_META[order.status];

  return (
    <div className="container max-w-3xl py-8">
      {/* Banner trở về từ cổng thanh toán */}
      {searchParams.paid === "1" && (
        <Banner ok>Thanh toán thành công! Cảm ơn bạn đã đặt hàng.</Banner>
      )}
      {searchParams.canceled === "1" && (
        <Banner>Thanh toán đã bị huỷ. Bạn có thể thử lại hoặc chọn COD.</Banner>
      )}

      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground">Mã đơn</p>
          <h1 className="font-display text-2xl font-extrabold tracking-tight">{order.code}</h1>
        </div>
        <Badge variant={meta.badge} className="text-sm">{meta.emoji} {meta.label}</Badge>
      </div>

      {/* Theo dõi đơn realtime (polling) */}
      <OrderTracking
        orderId={order.id}
        initial={{
          status: order.status,
          estimatedReadyAt: order.estimatedReadyAt?.toISOString() ?? null,
          restaurant: { name: order.restaurant.name, lat: order.restaurant.lat, lng: order.restaurant.lng },
          address: order.address
            ? { lat: order.address.lat, lng: order.address.lng, recipient: order.address.recipient }
            : null,
          rider: order.rider
            ? {
                currentLat: order.rider.currentLat,
                currentLng: order.rider.currentLng,
                vehiclePlate: order.rider.vehiclePlate,
                phone: order.rider.phone,
                user: { name: order.rider.user.name, image: order.rider.user.image },
              }
            : null,
        }}
      />

      {/* Đánh giá sau khi nhận (đơn hoàn tất, chưa đánh giá) */}
      {order.status === "COMPLETED" && !order.review && (
        <ReviewForm orderId={order.id} restaurantName={order.restaurant.name} />
      )}

      {/* Nhà hàng + địa chỉ */}
      <Card className="mt-5">
        <CardContent className="space-y-4 p-5">
          <Link href={`/nha-hang/${order.restaurant.slug}`} className="flex items-center gap-3 hover:text-brand">
            <div className="relative h-11 w-11 overflow-hidden rounded-xl bg-muted">
              {order.restaurant.logoImage && (
                <Image src={order.restaurant.logoImage} alt="" fill sizes="44px" className="object-cover" />
              )}
            </div>
            <div>
              <p className="flex items-center gap-1.5 font-semibold"><Store className="h-4 w-4 text-brand" /> {order.restaurant.name}</p>
              <p className="text-sm text-muted-foreground">{order.restaurant.addressLine}</p>
            </div>
          </Link>
          <Separator />
          {order.address && (
            <div className="flex gap-2 text-sm">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
              <div>
                <p className="font-medium">{order.address.recipient} · {order.address.phone}</p>
                <p className="text-muted-foreground">
                  {order.address.line}, {order.address.ward ? `${order.address.ward}, ` : ""}
                  {order.address.district}, {order.address.city}
                </p>
                {order.driverNote && <p className="mt-1 italic text-muted-foreground">Ghi chú: “{order.driverNote}”</p>}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Món + thanh toán */}
      <Card className="mt-5">
        <CardContent className="p-5">
          <h3 className="mb-3 font-display text-lg font-bold">Chi tiết món</h3>
          <div className="space-y-3">
            {order.items.map((it) => {
              const sel = it.selections as { variant?: string; options?: string[] } | null;
              const extras = [sel?.variant, ...(sel?.options ?? [])].filter(Boolean).join(" · ");
              return (
                <div key={it.id} className="flex justify-between gap-2 text-sm">
                  <span className="min-w-0">
                    <span className="font-medium">{it.quantity}× {it.name}</span>
                    {extras && <span className="block text-xs text-muted-foreground">{extras}</span>}
                    {it.note && <span className="block text-xs italic text-muted-foreground">“{it.note}”</span>}
                  </span>
                  <span className="shrink-0">{formatVND(it.unitPrice * it.quantity)}</span>
                </div>
              );
            })}
          </div>

          <Separator className="my-4" />
          <div className="space-y-2 text-sm">
            <Row label="Tạm tính" value={formatVND(order.subtotal)} />
            {order.discount > 0 && <Row label={`Giảm giá${order.couponCode ? ` (${order.couponCode})` : ""}`} value={`- ${formatVND(order.discount)}`} accent />}
            <Row label="Phí giao hàng" value={order.shippingFee === 0 ? "Miễn phí" : formatVND(order.shippingFee)} />
            <Separator />
            <div className="flex items-center justify-between">
              <span className="font-bold">Tổng cộng</span>
              <span className="font-display text-xl font-extrabold text-brand">{formatVND(order.total)}</span>
            </div>
            <div className="flex items-center justify-between pt-1 text-muted-foreground">
              <span>Thanh toán</span>
              <span>
                {PAYMENT_LABEL[order.paymentMethod] ?? order.paymentMethod}
                {" · "}
                <span className={order.payment?.status === "PAID" ? "font-semibold text-mint-600" : ""}>
                  {order.payment?.status === "PAID" ? "Đã thanh toán" : order.paymentMethod === "COD" ? "Thu khi giao" : "Chờ thanh toán"}
                </span>
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="mt-5 flex gap-3">
        <Button asChild variant="outline" className="flex-1">
          <Link href="/don-hang">Đơn hàng của tôi</Link>
        </Button>
        <ReorderButton
          restaurant={{ id: order.restaurant.id, name: order.restaurant.name, slug: order.restaurant.slug }}
          items={order.items.map((it) => ({
            menuItemId: it.menuItemId ?? "",
            name: it.name,
            unitPrice: it.unitPrice,
            quantity: it.quantity,
            selections: it.selections as { variant?: string; options?: string[] } | null,
            note: it.note,
          }))}
        />
      </div>
    </div>
  );
}

function Banner({ ok, children }: { ok?: boolean; children: React.ReactNode }) {
  return (
    <div className={cn(
      "mb-5 flex items-center gap-2 rounded-2xl border p-4 text-sm font-medium",
      ok ? "border-mint/30 bg-mint/10 text-mint-700 dark:text-mint-300" : "border-warning/30 bg-warning/10 text-amber-700 dark:text-amber-400"
    )}>
      {ok ? <CheckCircle2 className="h-5 w-5" /> : <Info className="h-5 w-5" />}
      {children}
    </div>
  );
}

function Row({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className={accent ? "font-semibold text-mint-600" : "font-medium"}>{value}</span>
    </div>
  );
}
