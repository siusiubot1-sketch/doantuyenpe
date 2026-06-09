"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";

const DAYS = ["Chủ Nhật", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"];

interface RestaurantData {
  name: string; description: string | null; phone: string | null;
  addressLine: string; city: string;
  baseShippingFee: number; baseDistanceKm: number; perKmFee: number;
  maxRadiusKm: number; freeShipThreshold: number | null; minOrder: number; estimatedPrepMin: number;
}
interface Hour { dayOfWeek: number; openTime: string; closeTime: string; isClosed: boolean }

export function SettingsForm({ restaurant, hours }: { restaurant: RestaurantData; hours: Hour[] }) {
  const router = useRouter();
  const [loading, setLoading] = React.useState(false);
  const [info, setInfo] = React.useState(restaurant);
  const [openingHours, setHours] = React.useState<Hour[]>(() =>
    Array.from({ length: 7 }, (_, day) =>
      hours.find((h) => h.dayOfWeek === day) ?? { dayOfWeek: day, openTime: "08:00", closeTime: "22:00", isClosed: false }
    )
  );

  function up<K extends keyof RestaurantData>(k: K, v: RestaurantData[K]) {
    setInfo((s) => ({ ...s, [k]: v }));
  }
  function upHour(day: number, patch: Partial<Hour>) {
    setHours((arr) => arr.map((h) => (h.dayOfWeek === day ? { ...h, ...patch } : h)));
  }

  async function save() {
    setLoading(true);
    try {
      const res = await fetch("/api/restaurant/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...info,
          freeShipThreshold: info.freeShipThreshold ? Number(info.freeShipThreshold) : null,
          openingHours,
        }),
      });
      const json = await res.json();
      if (!res.ok) { toast.error(json.error ?? "Lưu thất bại"); return; }
      toast.success("Đã lưu cài đặt");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-3xl space-y-5">
      <h1 className="font-display text-2xl font-extrabold tracking-tight">Cài đặt nhà hàng</h1>

      {/* Thông tin */}
      <Card><CardContent className="space-y-4 p-5">
        <h2 className="font-display text-lg font-bold">Thông tin cơ bản</h2>
        <Field label="Tên nhà hàng"><Input value={info.name} onChange={(e) => up("name", e.target.value)} /></Field>
        <Field label="Mô tả"><Textarea value={info.description ?? ""} onChange={(e) => up("description", e.target.value)} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Số điện thoại"><Input value={info.phone ?? ""} onChange={(e) => up("phone", e.target.value)} /></Field>
          <Field label="Thành phố"><Input value={info.city} onChange={(e) => up("city", e.target.value)} /></Field>
        </div>
        <Field label="Địa chỉ"><Input value={info.addressLine} onChange={(e) => up("addressLine", e.target.value)} /></Field>
      </CardContent></Card>

      {/* Phí giao hàng */}
      <Card><CardContent className="space-y-4 p-5">
        <h2 className="font-display text-lg font-bold">Phí giao hàng & đơn tối thiểu</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Field label="Phí ship cơ bản (₫)"><Input type="number" value={info.baseShippingFee} onChange={(e) => up("baseShippingFee", Number(e.target.value))} /></Field>
          <Field label="Số km miễn phí cộng thêm"><Input type="number" value={info.baseDistanceKm} onChange={(e) => up("baseDistanceKm", Number(e.target.value))} /></Field>
          <Field label="Phí mỗi km (₫)"><Input type="number" value={info.perKmFee} onChange={(e) => up("perKmFee", Number(e.target.value))} /></Field>
          <Field label="Bán kính giao tối đa (km)"><Input type="number" value={info.maxRadiusKm} onChange={(e) => up("maxRadiusKm", Number(e.target.value))} /></Field>
          <Field label="Miễn phí ship từ (₫)"><Input type="number" value={info.freeShipThreshold ?? ""} onChange={(e) => up("freeShipThreshold", e.target.value ? Number(e.target.value) : null)} /></Field>
          <Field label="Đơn tối thiểu (₫)"><Input type="number" value={info.minOrder} onChange={(e) => up("minOrder", Number(e.target.value))} /></Field>
          <Field label="Thời gian chuẩn bị (phút)"><Input type="number" value={info.estimatedPrepMin} onChange={(e) => up("estimatedPrepMin", Number(e.target.value))} /></Field>
        </div>
      </CardContent></Card>

      {/* Giờ mở cửa */}
      <Card><CardContent className="space-y-3 p-5">
        <h2 className="font-display text-lg font-bold">Giờ mở cửa</h2>
        {openingHours.map((h) => (
          <div key={h.dayOfWeek} className="flex flex-wrap items-center gap-3">
            <span className="w-20 text-sm font-medium">{DAYS[h.dayOfWeek]}</span>
            <Switch checked={!h.isClosed} onCheckedChange={(v) => upHour(h.dayOfWeek, { isClosed: !v })} aria-label="Mở cửa" />
            {h.isClosed ? (
              <span className="text-sm text-muted-foreground">Đóng cửa</span>
            ) : (
              <div className="flex items-center gap-2">
                <Input type="time" value={h.openTime} onChange={(e) => upHour(h.dayOfWeek, { openTime: e.target.value })} className="h-9 w-28" />
                <span className="text-muted-foreground">—</span>
                <Input type="time" value={h.closeTime} onChange={(e) => upHour(h.dayOfWeek, { closeTime: e.target.value })} className="h-9 w-28" />
              </div>
            )}
          </div>
        ))}
      </CardContent></Card>

      <Button variant="gradient" size="lg" onClick={save} disabled={loading} className="sticky bottom-4">
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Lưu cài đặt
      </Button>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="space-y-1.5"><Label>{label}</Label>{children}</div>;
}
