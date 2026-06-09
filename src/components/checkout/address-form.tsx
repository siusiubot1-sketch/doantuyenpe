"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { MapPreview } from "@/components/checkout/map-preview";
import { HCMC_DISTRICTS, districtByName } from "@/lib/data/hcmc-districts";
import { addressSchema } from "@/lib/validations/order";
import type { LatLng } from "@/lib/pricing";

interface AddressFormProps {
  restaurant: LatLng & { name?: string };
  onCreated: (address: any) => void;
  onCancel?: () => void;
}

/** Form thêm địa chỉ giao hàng: chọn quận (sinh toạ độ) + tinh chỉnh trên bản đồ. */
export function AddressForm({ restaurant, onCreated, onCancel }: AddressFormProps) {
  const [loading, setLoading] = React.useState(false);
  const [form, setForm] = React.useState({
    label: "Nhà",
    recipient: "",
    phone: "",
    line: "",
    ward: "",
    district: HCMC_DISTRICTS[0].name,
    note: "",
    isDefault: false,
  });
  const initial = districtByName(form.district)!;
  const [coord, setCoord] = React.useState<LatLng>({ lat: initial.lat, lng: initial.lng });

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  // Đổi quận -> nhảy toạ độ tới tâm quận
  function onDistrictChange(name: string) {
    update("district", name);
    const d = districtByName(name);
    if (d) setCoord({ lat: d.lat, lng: d.lng });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const payload = { ...form, city: "TP.HCM", lat: coord.lat, lng: coord.lng };
    const parsed = addressSchema.safeParse(payload);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Dữ liệu chưa hợp lệ");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/addresses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error ?? "Không lưu được địa chỉ");
        return;
      }
      toast.success("Đã thêm địa chỉ");
      onCreated(json.address);
    } catch {
      toast.error("Có lỗi xảy ra, thử lại sau");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="recipient">Người nhận</Label>
          <Input id="recipient" value={form.recipient} onChange={(e) => update("recipient", e.target.value)} placeholder="Họ tên" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="phone">Số điện thoại</Label>
          <Input id="phone" value={form.phone} onChange={(e) => update("phone", e.target.value)} placeholder="09xxxxxxxx" />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="line">Địa chỉ (số nhà, đường)</Label>
        <Input id="line" value={form.line} onChange={(e) => update("line", e.target.value)} placeholder="Vd: 27 Nguyễn Huệ" />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="ward">Phường/Xã</Label>
          <Input id="ward" value={form.ward} onChange={(e) => update("ward", e.target.value)} placeholder="(tuỳ chọn)" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="district">Quận/Huyện</Label>
          <select
            id="district"
            value={form.district}
            onChange={(e) => onDistrictChange(e.target.value)}
            className="flex h-11 w-full rounded-xl border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {HCMC_DISTRICTS.map((d) => (
              <option key={d.name} value={d.name}>{d.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Bản đồ chọn điểm giao */}
      <MapPreview restaurant={restaurant} delivery={coord} onPick={setCoord} />

      <div className="space-y-1.5">
        <Label htmlFor="note">Ghi chú cho tài xế</Label>
        <Textarea id="note" value={form.note} onChange={(e) => update("note", e.target.value)} placeholder="Vd: gọi trước khi tới, cổng màu xanh..." />
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={form.isDefault}
          onChange={(e) => update("isDefault", e.target.checked)}
          className="h-4 w-4 accent-brand"
        />
        Đặt làm địa chỉ mặc định
      </label>

      <div className="flex gap-2 pt-1">
        {onCancel && (
          <Button type="button" variant="outline" className="flex-1" onClick={onCancel}>
            Huỷ
          </Button>
        )}
        <Button type="submit" variant="gradient" className="flex-1" disabled={loading}>
          {loading && <Loader2 className="h-4 w-4 animate-spin" />} Lưu địa chỉ
        </Button>
      </div>
    </form>
  );
}
