"use client";

import * as React from "react";
import { Plus, Trash2, Ticket, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { formatVND } from "@/lib/utils";

interface Promo {
  id: string; code: string; title: string; type: "PERCENT" | "FIXED";
  value: number; maxDiscount: number | null; minOrder: number;
  usedCount: number; usageLimit: number | null; isActive: boolean;
}

export function PromotionsManager({
  initial,
  basePath = "/api/restaurant/promotions",
  title = "Khuyến mãi",
  subtitle = "Tạo và quản lý mã giảm giá của nhà hàng",
}: {
  initial: Promo[];
  basePath?: string;
  title?: string;
  subtitle?: string;
}) {
  const [promos, setPromos] = React.useState<Promo[]>(initial);
  const [open, setOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [form, setForm] = React.useState({
    code: "", title: "", type: "PERCENT" as "PERCENT" | "FIXED",
    value: "", maxDiscount: "", minOrder: "", usageLimit: "",
  });

  function up<K extends keyof typeof form>(k: K, v: (typeof form)[K]) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function create() {
    if (!form.code.trim() || !form.title.trim() || !form.value) {
      return toast.error("Nhập mã, tiêu đề và giá trị giảm");
    }
    setLoading(true);
    try {
      const res = await fetch(basePath, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: form.code, title: form.title, type: form.type,
          value: Number(form.value),
          maxDiscount: form.maxDiscount ? Number(form.maxDiscount) : undefined,
          minOrder: form.minOrder ? Number(form.minOrder) : 0,
          usageLimit: form.usageLimit ? Number(form.usageLimit) : undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) { toast.error(json.error ?? "Tạo mã thất bại"); return; }
      setPromos((p) => [json.promotion, ...p]);
      setForm({ code: "", title: "", type: "PERCENT", value: "", maxDiscount: "", minOrder: "", usageLimit: "" });
      setOpen(false);
      toast.success("Đã tạo mã khuyến mãi");
    } finally {
      setLoading(false);
    }
  }

  async function toggle(p: Promo) {
    setPromos((arr) => arr.map((x) => (x.id === p.id ? { ...x, isActive: !x.isActive } : x)));
    await fetch(`${basePath}/${p.id}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !p.isActive }),
    });
  }

  async function remove(p: Promo) {
    if (!confirm(`Xoá mã ${p.code}?`)) return;
    const res = await fetch(`${basePath}/${p.id}`, { method: "DELETE" });
    if (res.ok) { setPromos((arr) => arr.filter((x) => x.id !== p.id)); toast.success("Đã xoá"); }
    else toast.error("Xoá thất bại");
  }

  return (
    <div className="max-w-3xl space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight">{title}</h1>
          <p className="text-muted-foreground">{subtitle}</p>
        </div>
        <Button variant="gradient" onClick={() => setOpen((v) => !v)}><Plus className="h-4 w-4" /> Tạo mã</Button>
      </div>

      {open && (
        <Card><CardContent className="space-y-4 p-5">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Mã (VD: SUMMER20)"><Input value={form.code} onChange={(e) => up("code", e.target.value.toUpperCase())} /></Field>
            <Field label="Tiêu đề"><Input value={form.title} onChange={(e) => up("title", e.target.value)} placeholder="Giảm 20% cuối tuần" /></Field>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Field label="Loại">
              <select value={form.type} onChange={(e) => up("type", e.target.value as any)}
                className="flex h-11 w-full rounded-xl border border-input bg-background px-3 text-sm">
                <option value="PERCENT">Theo %</option>
                <option value="FIXED">Số tiền</option>
              </select>
            </Field>
            <Field label={form.type === "PERCENT" ? "Giảm (%)" : "Giảm (₫)"}><Input type="number" value={form.value} onChange={(e) => up("value", e.target.value)} /></Field>
            {form.type === "PERCENT" && <Field label="Giảm tối đa (₫)"><Input type="number" value={form.maxDiscount} onChange={(e) => up("maxDiscount", e.target.value)} /></Field>}
            <Field label="Đơn tối thiểu (₫)"><Input type="number" value={form.minOrder} onChange={(e) => up("minOrder", e.target.value)} /></Field>
            <Field label="Giới hạn lượt"><Input type="number" value={form.usageLimit} onChange={(e) => up("usageLimit", e.target.value)} placeholder="(trống = ∞)" /></Field>
          </div>
          <Button variant="gradient" onClick={create} disabled={loading}>
            {loading && <Loader2 className="h-4 w-4 animate-spin" />} Lưu mã
          </Button>
        </CardContent></Card>
      )}

      {promos.length === 0 ? (
        <Card><CardContent className="flex flex-col items-center py-12 text-center text-muted-foreground">
          <Ticket className="h-10 w-10 opacity-30" />
          <p className="mt-3 text-sm">Chưa có mã khuyến mãi nào</p>
        </CardContent></Card>
      ) : (
        <div className="space-y-3">
          {promos.map((p) => (
            <Card key={p.id}>
              <CardContent className="flex items-center gap-4 p-4">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand"><Ticket className="h-6 w-6" /></span>
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2 font-bold">
                    {p.code}
                    <Badge variant={p.isActive ? "success" : "muted"}>{p.isActive ? "Đang chạy" : "Tạm tắt"}</Badge>
                  </p>
                  <p className="text-sm text-muted-foreground">{p.title}</p>
                  <p className="text-xs text-muted-foreground">
                    Giảm {p.type === "PERCENT" ? `${p.value}%${p.maxDiscount ? ` (tối đa ${formatVND(p.maxDiscount)})` : ""}` : formatVND(p.value)}
                    {p.minOrder > 0 && ` · đơn từ ${formatVND(p.minOrder)}`}
                    {` · đã dùng ${p.usedCount}${p.usageLimit ? `/${p.usageLimit}` : ""}`}
                  </p>
                </div>
                <Switch checked={p.isActive} onCheckedChange={() => toggle(p)} aria-label="Bật/tắt mã" />
                <Button size="icon" variant="ghost" className="text-destructive" onClick={() => remove(p)}><Trash2 className="h-4 w-4" /></Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="space-y-1.5"><Label>{label}</Label>{children}</div>;
}
