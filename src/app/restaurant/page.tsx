import Link from "next/link";
import { DollarSign, Clock, Star, ArrowRight, TrendingUp } from "lucide-react";
import { requireRestaurantContext } from "@/lib/restaurant-auth";
import { getRestaurantStats, getRestaurantOrders } from "@/lib/queries/restaurant-admin";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BarChart, HBarList } from "@/components/restaurant/bar-chart";
import { ORDER_STATUS_META } from "@/lib/order-status";
import { formatVND } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Tổng quan nhà hàng" };

export default async function RestaurantOverview() {
  const { restaurant } = await requireRestaurantContext();
  if (!restaurant) return null; // layout đã xử lý

  const [stats, recentOrders] = await Promise.all([
    getRestaurantStats(restaurant.id),
    getRestaurantOrders(restaurant.id),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold tracking-tight">Xin chào, {restaurant.name} 👋</h1>
        <p className="text-muted-foreground">Tổng quan hoạt động hôm nay</p>
      </div>

      {/* Thẻ số liệu */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={<DollarSign className="h-5 w-5" />} label="Doanh thu hôm nay" value={formatVND(stats.revenueToday)} sub={`${stats.ordersToday} đơn`} tone="brand" />
        <StatCard icon={<TrendingUp className="h-5 w-5" />} label="Doanh thu 7 ngày" value={formatVND(stats.revenue7d)} sub={`${stats.orders7d} đơn`} tone="mint" />
        <StatCard icon={<Clock className="h-5 w-5" />} label="Đơn chờ xử lý" value={String(stats.pendingCount)} sub="cần xác nhận" tone="warning" />
        <StatCard icon={<Star className="h-5 w-5" />} label="Đánh giá TB" value={stats.ratingAvg.toFixed(1)} sub={`${stats.ratingCount} lượt`} tone="brand" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        {/* Biểu đồ doanh thu */}
        <Card>
          <CardContent className="p-5">
            <h2 className="mb-4 font-display text-lg font-bold">Doanh thu 7 ngày qua</h2>
            <BarChart data={stats.byDay.map((d) => ({ label: d.label, value: d.revenue }))} />
          </CardContent>
        </Card>

        {/* Top món */}
        <Card>
          <CardContent className="p-5">
            <h2 className="mb-4 font-display text-lg font-bold">🔥 Món bán chạy</h2>
            <HBarList data={stats.topItems.map((t) => ({ name: t.name, value: t.quantity }))} />
          </CardContent>
        </Card>
      </div>

      {/* Đơn gần đây */}
      <Card>
        <CardContent className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold">Đơn gần đây</h2>
            <Button asChild variant="ghost" size="sm">
              <Link href="/restaurant/don-hang">Xem tất cả <ArrowRight className="h-4 w-4" /></Link>
            </Button>
          </div>
          {recentOrders.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">Chưa có đơn hàng nào.</p>
          ) : (
            <div className="divide-y">
              {recentOrders.slice(0, 6).map((o) => {
                const meta = ORDER_STATUS_META[o.status];
                return (
                  <div key={o.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="flex items-center gap-2 font-semibold">
                        {o.code}
                        <Badge variant={meta.badge} className="text-[10px]">{meta.label}</Badge>
                      </p>
                      <p className="truncate text-sm text-muted-foreground">
                        {o.user.name ?? "Khách"} · {o.items.reduce((s, i) => s + i.quantity, 0)} món
                      </p>
                    </div>
                    <span className="shrink-0 font-bold text-brand">{formatVND(o.total)}</span>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({
  icon, label, value, sub, tone,
}: {
  icon: React.ReactNode; label: string; value: string; sub: string;
  tone: "brand" | "mint" | "warning";
}) {
  const toneCls = {
    brand: "bg-brand/10 text-brand",
    mint: "bg-mint/10 text-mint",
    warning: "bg-warning/15 text-amber-600",
  }[tone];
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <span className={`grid h-10 w-10 place-items-center rounded-xl ${toneCls}`}>{icon}</span>
        </div>
        <p className="mt-3 text-2xl font-extrabold tracking-tight">{value}</p>
        <p className="text-sm font-medium">{label}</p>
        <p className="text-xs text-muted-foreground">{sub}</p>
      </CardContent>
    </Card>
  );
}
