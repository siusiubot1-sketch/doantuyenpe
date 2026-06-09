import Link from "next/link";
import { DollarSign, ShoppingBag, Users, Store, ArrowRight } from "lucide-react";
import { getAdminStats } from "@/lib/queries/admin";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BarChart, HBarList } from "@/components/restaurant/bar-chart";
import { formatVND } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Tổng quan hệ thống" };

export default async function AdminOverview() {
  const stats = await getAdminStats();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold tracking-tight">Tổng quan hệ thống</h1>
        <p className="text-muted-foreground">Toàn cảnh hoạt động của sàn Tuyên Food</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={<DollarSign className="h-5 w-5" />} label="GMV (tổng giá trị đơn)" value={formatVND(stats.gmv)} sub={`Hôm nay ${formatVND(stats.revenueToday)}`} tone="brand" />
        <StatCard icon={<ShoppingBag className="h-5 w-5" />} label="Tổng số đơn" value={stats.totalOrders.toLocaleString("vi-VN")} sub="đã đặt" tone="mint" />
        <StatCard icon={<Users className="h-5 w-5" />} label="Người dùng" value={stats.usersCount.toLocaleString("vi-VN")} sub={`+${stats.newUsers7d} trong 7 ngày`} tone="brand" />
        <StatCard icon={<Store className="h-5 w-5" />} label="Nhà hàng" value={String(stats.restaurantsCount)} sub={`${stats.pendingRestaurants} chờ duyệt`} tone="warning" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardContent className="p-5">
            <h2 className="mb-4 font-display text-lg font-bold">Doanh thu toàn sàn 7 ngày</h2>
            <BarChart data={stats.byDay.map((d) => ({ label: d.label, value: d.revenue }))} />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-lg font-bold">🏆 Top nhà hàng</h2>
              <Button asChild variant="ghost" size="sm"><Link href="/admin/nha-hang">Tất cả <ArrowRight className="h-4 w-4" /></Link></Button>
            </div>
            <HBarList data={stats.topRestaurants.map((t) => ({ name: t.name, value: Math.round(t.revenue / 1000) }))} />
            <p className="mt-2 text-xs text-muted-foreground">* đơn vị: nghìn ₫ doanh thu</p>
          </CardContent>
        </Card>
      </div>

      {stats.pendingRestaurants > 0 && (
        <Card className="border-warning/30 bg-warning/5">
          <CardContent className="flex items-center justify-between p-5">
            <div className="flex items-center gap-3">
              <Badge variant="warning">{stats.pendingRestaurants}</Badge>
              <span className="font-medium">nhà hàng đang chờ duyệt</span>
            </div>
            <Button asChild variant="gradient" size="sm"><Link href="/admin/nha-hang">Duyệt ngay</Link></Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function StatCard({
  icon, label, value, sub, tone,
}: {
  icon: React.ReactNode; label: string; value: string; sub: string;
  tone: "brand" | "mint" | "warning";
}) {
  const toneCls = { brand: "bg-brand/10 text-brand", mint: "bg-mint/10 text-mint", warning: "bg-warning/15 text-amber-600" }[tone];
  return (
    <Card>
      <CardContent className="p-5">
        <span className={`grid h-10 w-10 place-items-center rounded-xl ${toneCls}`}>{icon}</span>
        <p className="mt-3 text-2xl font-extrabold tracking-tight">{value}</p>
        <p className="text-sm font-medium">{label}</p>
        <p className="text-xs text-muted-foreground">{sub}</p>
      </CardContent>
    </Card>
  );
}
