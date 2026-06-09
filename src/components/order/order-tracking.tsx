"use client";

import * as React from "react";
import { CheckCircle2, Clock, Phone } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import type { OrderStatus } from "@prisma/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MapPreview } from "@/components/checkout/map-preview";
import { ORDER_STATUS_META, STATUS_FLOW, statusStep } from "@/lib/order-status";
import { cn } from "@/lib/utils";

interface TrackData {
  status: OrderStatus;
  estimatedReadyAt: string | null;
  restaurant: { name: string; lat: number; lng: number };
  address: { lat: number; lng: number; recipient: string } | null;
  rider: {
    currentLat: number | null;
    currentLng: number | null;
    vehiclePlate: string | null;
    phone: string | null;
    user: { name: string | null; image: string | null };
  } | null;
}

/** Theo dõi đơn realtime bằng polling (4s). Có nút mô phỏng cho mục đích demo. */
export function OrderTracking({ orderId, initial }: { orderId: string; initial: TrackData }) {
  const [data, setData] = React.useState<TrackData>(initial);
  const prevStatus = React.useRef<OrderStatus>(initial.status);

  const terminal = data.status === "COMPLETED" || data.status === "CANCELLED";

  const refetch = React.useCallback(async () => {
    try {
      const res = await fetch(`/api/orders/${orderId}`);
      if (!res.ok) return;
      const json = await res.json();
      if (json.order) {
        setData(json.order);
        if (json.order.status !== prevStatus.current) {
          const m = ORDER_STATUS_META[json.order.status as OrderStatus];
          toast.success(`${m.emoji} ${m.label}`);
          prevStatus.current = json.order.status;
        }
      }
    } catch {
      /* im lặng */
    }
  }, [orderId]);

  // Polling realtime
  React.useEffect(() => {
    if (terminal) return;
    const t = setInterval(refetch, 4000);
    return () => clearInterval(t);
  }, [terminal, refetch]);

  const meta = ORDER_STATUS_META[data.status];
  const curStep = statusStep(data.status);
  const isDelivering = data.status === "DELIVERING";
  const riderPos =
    data.rider?.currentLat != null && data.rider?.currentLng != null
      ? { lat: data.rider.currentLat, lng: data.rider.currentLng }
      : null;

  if (data.status === "CANCELLED") {
    return (
      <Card className="mt-5 border-destructive/30">
        <CardContent className="p-6 text-center">
          <p className="text-lg font-bold text-destructive">❌ Đơn đã huỷ</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="mt-5">
      <CardContent className="p-6">
        {/* Thanh tiến trình */}
        <div className="flex items-center justify-between">
          {STATUS_FLOW.map((s, i) => {
            const done = i <= curStep;
            const m = ORDER_STATUS_META[s];
            return (
              <div key={s} className="flex flex-1 flex-col items-center text-center last:flex-none">
                <div className="flex w-full items-center">
                  {i > 0 && <span className={cn("h-1 flex-1 rounded-full transition-colors", done ? "bg-brand" : "bg-muted")} />}
                  <motion.span
                    animate={i === curStep ? { scale: [1, 1.15, 1] } : {}}
                    transition={{ duration: 0.6, repeat: i === curStep && !terminal ? Infinity : 0, repeatDelay: 1 }}
                    className={cn(
                      "grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm transition-colors",
                      done ? "bg-brand text-white shadow-brand" : "bg-muted text-muted-foreground"
                    )}
                  >
                    {done ? <CheckCircle2 className="h-5 w-5" /> : i + 1}
                  </motion.span>
                  {i < STATUS_FLOW.length - 1 && (
                    <span className={cn("h-1 flex-1 rounded-full transition-colors", i < curStep ? "bg-brand" : "bg-muted")} />
                  )}
                </div>
                <span className="mt-2 text-[11px] font-medium leading-tight">{m.label}</span>
              </div>
            );
          })}
        </div>

        <p className="mt-4 flex items-center justify-center gap-1.5 text-sm font-medium">
          <span className="text-base">{meta.emoji}</span> {meta.label}
        </p>
        <p className="mt-1 flex items-center justify-center gap-1.5 text-sm text-muted-foreground">
          <Clock className="h-4 w-4 text-mint" />
          {data.status === "COMPLETED"
            ? "Đơn đã hoàn tất — chúc bạn ngon miệng!"
            : data.estimatedReadyAt
              ? `Dự kiến: ${new Date(data.estimatedReadyAt).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}`
              : "Đang cập nhật thời gian"}
        </p>

        {/* Tài xế + bản đồ khi đang giao */}
        {isDelivering && data.rider && (
          <div className="mt-5 space-y-4">
            <div className="flex items-center gap-3 rounded-2xl border bg-muted/30 p-3">
              <Avatar className="h-12 w-12">
                {data.rider.user.image && <AvatarImage src={data.rider.user.image} alt="" />}
                <AvatarFallback>{data.rider.user.name?.[0] ?? "T"}</AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{data.rider.user.name ?? "Tài xế"}</p>
                <p className="text-sm text-muted-foreground">
                  🛵 {data.rider.vehiclePlate ?? "—"}
                </p>
              </div>
              {data.rider.phone && (
                <Button asChild size="icon" variant="mint" className="rounded-full">
                  <a href={`tel:${data.rider.phone}`} aria-label="Gọi tài xế">
                    <Phone className="h-4 w-4" />
                  </a>
                </Button>
              )}
            </div>

            {data.address && (
              <MapPreview
                restaurant={data.restaurant}
                delivery={data.address}
                rider={riderPos}
              />
            )}
          </div>
        )}

      </CardContent>
    </Card>
  );
}
