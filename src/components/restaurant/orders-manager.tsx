"use client";

import * as React from "react";
import { Loader2, MapPin, Clock, Volume2, VolumeX, Bell } from "lucide-react";
import { toast } from "sonner";
import type { OrderStatus } from "@prisma/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ORDER_STATUS_META } from "@/lib/order-status";
import { formatVND } from "@/lib/utils";

interface AdminOrder {
  id: string; code: string; status: OrderStatus; total: number;
  placedAt: string | Date; driverNote: string | null;
  items: { id: string; name: string; quantity: number; note: string | null }[];
  address: { recipient: string; phone: string; line: string; district: string | null } | null;
  user: { name: string | null };
}

// Hành động kế tiếp theo trạng thái hiện tại
const NEXT_ACTION: Partial<Record<OrderStatus, { to: OrderStatus; label: string }>> = {
  PENDING: { to: "CONFIRMED", label: "Xác nhận đơn" },
  CONFIRMED: { to: "PREPARING", label: "Bắt đầu nấu" },
  PREPARING: { to: "READY", label: "Đã nấu xong" },
  READY: { to: "DELIVERING", label: "Giao hàng" },
  DELIVERING: { to: "COMPLETED", label: "Hoàn tất" },
};

const TABS: { key: string; label: string; match: OrderStatus[] }[] = [
  { key: "new", label: "Chờ xác nhận", match: ["PENDING"] },
  { key: "cooking", label: "Đang chuẩn bị", match: ["CONFIRMED", "PREPARING", "READY"] },
  { key: "delivering", label: "Đang giao", match: ["DELIVERING"] },
  { key: "done", label: "Hoàn tất", match: ["COMPLETED"] },
  { key: "cancelled", label: "Đã huỷ", match: ["CANCELLED"] },
];

function playBeep() {
  try {
    const Ctx = window.AudioContext || (window as any).webkitAudioContext;
    const ctx = new Ctx();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.connect(g);
    g.connect(ctx.destination);
    o.type = "sine";
    o.frequency.value = 880;
    g.gain.setValueAtTime(0.08, ctx.currentTime);
    o.start();
    o.stop(ctx.currentTime + 0.25);
  } catch {
    /* trình duyệt chặn audio */
  }
}

/** Quản lý đơn realtime cho nhà hàng (polling 8s + âm báo đơn mới). */
export function OrdersManager({ initialOrders }: { initialOrders: AdminOrder[] }) {
  const [orders, setOrders] = React.useState<AdminOrder[]>(initialOrders);
  const [soundOn, setSoundOn] = React.useState(true);
  const [busy, setBusy] = React.useState<string | null>(null);
  const knownPending = React.useRef<Set<string>>(
    new Set(initialOrders.filter((o) => o.status === "PENDING").map((o) => o.id))
  );

  const refetch = React.useCallback(async () => {
    try {
      const res = await fetch("/api/restaurant/orders");
      if (!res.ok) return;
      const json = await res.json();
      const list: AdminOrder[] = json.orders ?? [];
      // Phát hiện đơn mới (PENDING chưa từng thấy)
      const newPending = list.filter((o) => o.status === "PENDING" && !knownPending.current.has(o.id));
      if (newPending.length > 0) {
        if (soundOn) playBeep();
        toast.info(`🔔 ${newPending.length} đơn mới!`);
      }
      knownPending.current = new Set(list.filter((o) => o.status === "PENDING").map((o) => o.id));
      setOrders(list);
    } catch {
      /* im lặng */
    }
  }, [soundOn]);

  React.useEffect(() => {
    const t = setInterval(refetch, 8000);
    return () => clearInterval(t);
  }, [refetch]);

  async function updateStatus(id: string, to: OrderStatus) {
    setBusy(id);
    try {
      const res = await fetch(`/api/restaurant/orders/${id}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: to }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error ?? "Cập nhật thất bại");
        return;
      }
      toast.success(`Đã cập nhật: ${ORDER_STATUS_META[to].label}`);
      setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status: to } : o)));
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight">Quản lý đơn hàng</h1>
          <p className="text-muted-foreground">Cập nhật realtime · âm báo khi có đơn mới</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => setSoundOn((v) => !v)}>
          {soundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          {soundOn ? "Âm báo bật" : "Âm báo tắt"}
        </Button>
      </div>

      <Tabs defaultValue="new">
        <TabsList className="flex h-auto w-full flex-wrap justify-start">
          {TABS.map((t) => {
            const count = orders.filter((o) => t.match.includes(o.status)).length;
            return (
              <TabsTrigger key={t.key} value={t.key} className="gap-1.5">
                {t.label}
                {count > 0 && <Badge variant={t.key === "new" ? "default" : "muted"} className="h-5 px-1.5 text-[10px]">{count}</Badge>}
              </TabsTrigger>
            );
          })}
        </TabsList>

        {TABS.map((t) => {
          const list = orders.filter((o) => t.match.includes(o.status));
          return (
            <TabsContent key={t.key} value={t.key}>
              {list.length === 0 ? (
                <div className="flex flex-col items-center py-16 text-center text-muted-foreground">
                  <Bell className="h-10 w-10 opacity-30" />
                  <p className="mt-3 text-sm">Không có đơn nào ở mục này</p>
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {list.map((o) => (
                    <OrderCard key={o.id} order={o} busy={busy === o.id} onUpdate={updateStatus} />
                  ))}
                </div>
              )}
            </TabsContent>
          );
        })}
      </Tabs>
    </div>
  );
}

function OrderCard({
  order, busy, onUpdate,
}: {
  order: AdminOrder; busy: boolean; onUpdate: (id: string, to: OrderStatus) => void;
}) {
  const meta = ORDER_STATUS_META[order.status];
  const action = NEXT_ACTION[order.status];
  const time = new Date(order.placedAt).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });

  return (
    <Card className={order.status === "PENDING" ? "border-brand/40 ring-1 ring-brand/20" : ""}>
      <CardContent className="space-y-3 p-4">
        <div className="flex items-center justify-between">
          <span className="font-bold">{order.code}</span>
          <Badge variant={meta.badge}>{meta.emoji} {meta.label}</Badge>
        </div>

        <div className="space-y-1 text-sm">
          {order.items.map((it) => (
            <div key={it.id} className="flex justify-between gap-2">
              <span><span className="font-semibold text-brand">{it.quantity}×</span> {it.name}</span>
            </div>
          ))}
        </div>

        {order.address && (
          <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            {order.address.recipient} · {order.address.line}, {order.address.district}
          </p>
        )}
        {order.driverNote && <p className="text-xs italic text-muted-foreground">Ghi chú: “{order.driverNote}”</p>}

        <div className="flex items-center justify-between border-t pt-3">
          <span className="flex items-center gap-1 text-xs text-muted-foreground"><Clock className="h-3.5 w-3.5" /> {time}</span>
          <span className="font-bold text-brand">{formatVND(order.total)}</span>
        </div>

        {action && (
          <div className="flex gap-2">
            {order.status === "PENDING" && (
              <Button variant="outline" size="sm" className="flex-1 text-destructive" disabled={busy} onClick={() => onUpdate(order.id, "CANCELLED")}>
                Từ chối
              </Button>
            )}
            <Button variant="gradient" size="sm" className="flex-1" disabled={busy} onClick={() => onUpdate(order.id, action.to)}>
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : action.label}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
