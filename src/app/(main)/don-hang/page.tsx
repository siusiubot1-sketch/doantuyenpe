import Link from "next/link";
import Image from "next/image";
import { ChevronRight, Receipt } from "lucide-react";
import { requireUser } from "@/lib/session";
import { getUserOrders } from "@/lib/queries/orders";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ORDER_STATUS_META } from "@/lib/order-status";
import { formatVND } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Đơn hàng của tôi" };

export default async function OrdersPage() {
  const user = await requireUser("/don-hang");
  const orders = await getUserOrders(user.id).catch(() => []);

  return (
    <div className="container max-w-3xl py-8">
      <h1 className="font-display text-3xl font-extrabold tracking-tight">Đơn hàng của tôi</h1>

      {orders.length === 0 ? (
        <div className="mt-10 flex flex-col items-center rounded-3xl border border-dashed py-16 text-center">
          <span className="grid h-16 w-16 place-items-center rounded-2xl bg-muted text-2xl">
            <Receipt className="h-7 w-7 text-muted-foreground" />
          </span>
          <h2 className="mt-4 text-lg font-bold">Chưa có đơn hàng nào</h2>
          <p className="mt-1 text-sm text-muted-foreground">Hãy đặt món đầu tiên của bạn nhé!</p>
          <Button asChild variant="gradient" className="mt-5">
            <Link href="/nha-hang">Đặt món ngay</Link>
          </Button>
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {orders.map((o) => {
            const meta = ORDER_STATUS_META[o.status];
            return (
              <Link key={o.id} href={`/don-hang/${o.id}`}>
                <Card className="transition-shadow hover:shadow-soft-md">
                  <CardContent className="flex items-center gap-4 p-4">
                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-muted">
                      {o.restaurant.logoImage && (
                        <Image src={o.restaurant.logoImage} alt="" fill sizes="48px" className="object-cover" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="truncate font-semibold">{o.restaurant.name}</span>
                        <Badge variant={meta.badge} className="shrink-0">{meta.emoji} {meta.label}</Badge>
                      </div>
                      <p className="truncate text-sm text-muted-foreground">
                        {o.code} · {o.items.reduce((s, i) => s + i.quantity, 0)} món ·{" "}
                        {o.items.map((i) => i.name).slice(0, 2).join(", ")}
                        {o.items.length > 2 ? "..." : ""}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="font-bold text-brand">{formatVND(o.total)}</p>
                      <ChevronRight className="ml-auto h-4 w-4 text-muted-foreground" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
