"use client";

import * as React from "react";
import Image from "next/image";
import { Star, Check, Ban, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";

type Status = "PENDING" | "ACTIVE" | "SUSPENDED" | "CLOSED";
interface Row {
  id: string; name: string; status: Status; city: string;
  ratingAvg: number; ratingCount: number; isFeatured: boolean; logoImage: string | null;
  owner: { name: string | null; email: string } | null;
  _count: { orders: number; menuItems: number };
}

const STATUS_META: Record<Status, { label: string; badge: "warning" | "success" | "destructive" | "muted" }> = {
  PENDING: { label: "Chờ duyệt", badge: "warning" },
  ACTIVE: { label: "Đang hoạt động", badge: "success" },
  SUSPENDED: { label: "Tạm khoá", badge: "destructive" },
  CLOSED: { label: "Đóng cửa", badge: "muted" },
};

export function RestaurantsManager({ initial }: { initial: Row[] }) {
  const [rows, setRows] = React.useState<Row[]>(initial);

  async function patch(id: string, data: Partial<{ status: Status; isFeatured: boolean }>) {
    setRows((arr) => arr.map((r) => (r.id === id ? { ...r, ...data } : r)));
    const res = await fetch(`/api/admin/restaurants/${id}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data),
    });
    if (!res.ok) toast.error("Cập nhật thất bại");
    else toast.success("Đã cập nhật");
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-extrabold tracking-tight">Quản lý nhà hàng</h1>
        <p className="text-muted-foreground">Duyệt, khoá và đề cử nhà hàng nổi bật</p>
      </div>

      <div className="space-y-3">
        {rows.map((r) => {
          const meta = STATUS_META[r.status];
          return (
            <Card key={r.id}>
              <CardContent className="flex flex-wrap items-center gap-4 p-4">
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-muted">
                  {r.logoImage && <Image src={r.logoImage} alt="" fill sizes="56px" className="object-cover" />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2 font-bold">
                    {r.name}
                    <Badge variant={meta.badge}>{meta.label}</Badge>
                    {r.isFeatured && <Badge variant="default" className="gap-0.5"><Sparkles className="h-3 w-3" /> Nổi bật</Badge>}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {r.city} · {r.owner?.email ?? "—"} · {r._count.menuItems} món · {r._count.orders} đơn
                  </p>
                  <p className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Star className="h-3 w-3 fill-warning text-warning" /> {r.ratingAvg.toFixed(1)} ({r.ratingCount})
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    Nổi bật
                    <Switch checked={r.isFeatured} onCheckedChange={(v) => patch(r.id, { isFeatured: v })} aria-label="Đề cử nổi bật" />
                  </label>
                  {r.status === "PENDING" && (
                    <Button size="sm" variant="mint" onClick={() => patch(r.id, { status: "ACTIVE" })}>
                      <Check className="h-4 w-4" /> Duyệt
                    </Button>
                  )}
                  {r.status === "ACTIVE" && (
                    <Button size="sm" variant="outline" className="text-destructive" onClick={() => patch(r.id, { status: "SUSPENDED" })}>
                      <Ban className="h-4 w-4" /> Khoá
                    </Button>
                  )}
                  {r.status === "SUSPENDED" && (
                    <Button size="sm" variant="outline" onClick={() => patch(r.id, { status: "ACTIVE" })}>
                      Mở lại
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
