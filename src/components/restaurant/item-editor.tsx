"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Loader2, GripVertical } from "lucide-react";
import { toast } from "sonner";
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import type { RestaurantMenuItem } from "@/lib/queries/restaurant-admin";

interface Group { id: string; name: string }
interface VariantForm { name: string; priceDelta: number; isDefault: boolean }
interface OptionForm { name: string; priceDelta: number }
interface OptionGroupForm { name: string; minSelect: number; maxSelect: number; options: OptionForm[] }

export function ItemEditor({
  open, onOpenChange, groups, item, defaultGroupId,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  groups: Group[];
  item?: RestaurantMenuItem | null;
  defaultGroupId?: string;
}) {
  const router = useRouter();
  const isEdit = !!item;
  const [loading, setLoading] = React.useState(false);

  const [form, setForm] = React.useState(() => initForm(item, defaultGroupId));
  const [variants, setVariants] = React.useState<VariantForm[]>([]);
  const [optionGroups, setOptionGroups] = React.useState<OptionGroupForm[]>([]);

  // Khởi tạo lại khi mở
  React.useEffect(() => {
    if (!open) return;
    setForm(initForm(item, defaultGroupId));
    setVariants(item?.variants.map((v) => ({ name: v.name, priceDelta: v.priceDelta, isDefault: v.isDefault })) ?? []);
    setOptionGroups(
      item?.optionGroups.map((og) => ({
        name: og.name, minSelect: og.minSelect, maxSelect: og.maxSelect,
        options: og.options.map((o) => ({ name: o.name, priceDelta: o.priceDelta })),
      })) ?? []
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  function up<K extends keyof typeof form>(k: K, v: (typeof form)[K]) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function save() {
    if (!form.name.trim()) return toast.error("Nhập tên món");
    if (!form.basePrice || Number(form.basePrice) < 0) return toast.error("Nhập giá hợp lệ");
    setLoading(true);
    try {
      const payload = {
        ...form,
        basePrice: Number(form.basePrice),
        groupId: form.groupId || null,
        variants,
        optionGroups,
      };
      const res = await fetch(
        isEdit ? `/api/restaurant/menu/items/${item!.id}` : "/api/restaurant/menu/items",
        {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error ?? "Lưu thất bại");
        return;
      }
      toast.success(isEdit ? "Đã cập nhật món" : "Đã thêm món");
      onOpenChange(false);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full overflow-y-auto p-0 sm:max-w-lg">
        <SheetHeader className="border-b text-left">
          <SheetTitle>{isEdit ? "Sửa món" : "Thêm món mới"}</SheetTitle>
        </SheetHeader>

        <div className="space-y-5 p-6">
          {/* Ảnh xem trước */}
          {form.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={form.image} alt="" className="h-40 w-full rounded-xl object-cover" />
          )}
          <Field label="URL ảnh món">
            <Input value={form.image} onChange={(e) => up("image", e.target.value)} placeholder="https://images.unsplash.com/..." />
            <p className="mt-1 text-xs text-muted-foreground">
              Dán URL ảnh (vd Unsplash). Upload S3 sẽ bật khi cấu hình storage.
            </p>
          </Field>

          <Field label="Tên món *">
            <Input value={form.name} onChange={(e) => up("name", e.target.value)} placeholder="Vd: Cơm tấm sườn bì chả" />
          </Field>
          <Field label="Mô tả">
            <Textarea value={form.description} onChange={(e) => up("description", e.target.value)} placeholder="Mô tả ngắn về món" />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Giá (VND) *">
              <Input type="number" value={form.basePrice} onChange={(e) => up("basePrice", e.target.value as any)} placeholder="45000" />
            </Field>
            <Field label="Nhóm món">
              <select
                value={form.groupId}
                onChange={(e) => up("groupId", e.target.value)}
                className="flex h-11 w-full rounded-xl border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="">— Chưa phân loại —</option>
                {groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
              </select>
            </Field>
          </div>

          <div className="flex items-center justify-between rounded-xl border p-3">
            <span className="text-sm font-medium">Còn hàng</span>
            <Switch checked={form.isAvailable} onCheckedChange={(v) => up("isAvailable", v)} />
          </div>
          <div className="flex items-center justify-between rounded-xl border p-3">
            <span className="text-sm font-medium">Gắn nhãn “Bán chạy”</span>
            <Switch checked={form.isBestSeller} onCheckedChange={(v) => up("isBestSeller", v)} />
          </div>

          <Separator />

          {/* Biến thể (size) */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <p className="font-bold">Biến thể (size)</p>
              <Button size="sm" variant="outline" onClick={() => setVariants((v) => [...v, { name: "", priceDelta: 0, isDefault: v.length === 0 }])}>
                <Plus className="h-4 w-4" /> Thêm
              </Button>
            </div>
            <div className="space-y-2">
              {variants.map((v, i) => (
                <div key={i} className="flex items-center gap-2">
                  <GripVertical className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <Input className="h-9 flex-1" placeholder="Tên (vd: Lớn)" value={v.name}
                    onChange={(e) => setVariants((arr) => arr.map((x, j) => j === i ? { ...x, name: e.target.value } : x))} />
                  <Input className="h-9 w-28" type="number" placeholder="+giá" value={v.priceDelta}
                    onChange={(e) => setVariants((arr) => arr.map((x, j) => j === i ? { ...x, priceDelta: Number(e.target.value) } : x))} />
                  <Button size="icon" variant="ghost" className="h-9 w-9 shrink-0 text-destructive" onClick={() => setVariants((arr) => arr.filter((_, j) => j !== i))}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              {variants.length === 0 && <p className="text-xs text-muted-foreground">Chưa có biến thể.</p>}
            </div>
          </div>

          {/* Nhóm topping */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <p className="font-bold">Nhóm topping / tuỳ chọn</p>
              <Button size="sm" variant="outline" onClick={() => setOptionGroups((g) => [...g, { name: "", minSelect: 0, maxSelect: 3, options: [] }])}>
                <Plus className="h-4 w-4" /> Thêm nhóm
              </Button>
            </div>
            <div className="space-y-3">
              {optionGroups.map((og, gi) => (
                <div key={gi} className="rounded-xl border p-3">
                  <div className="flex items-center gap-2">
                    <Input className="h-9 flex-1" placeholder="Tên nhóm (vd: Topping)" value={og.name}
                      onChange={(e) => setOptionGroups((arr) => arr.map((x, j) => j === gi ? { ...x, name: e.target.value } : x))} />
                    <Button size="icon" variant="ghost" className="h-9 w-9 text-destructive" onClick={() => setOptionGroups((arr) => arr.filter((_, j) => j !== gi))}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                    Chọn tối thiểu
                    <Input className="h-8 w-16" type="number" value={og.minSelect}
                      onChange={(e) => setOptionGroups((arr) => arr.map((x, j) => j === gi ? { ...x, minSelect: Number(e.target.value) } : x))} />
                    tối đa
                    <Input className="h-8 w-16" type="number" value={og.maxSelect}
                      onChange={(e) => setOptionGroups((arr) => arr.map((x, j) => j === gi ? { ...x, maxSelect: Number(e.target.value) } : x))} />
                  </div>
                  <div className="mt-2 space-y-1.5">
                    {og.options.map((o, oi) => (
                      <div key={oi} className="flex items-center gap-2">
                        <Input className="h-8 flex-1" placeholder="Tên topping" value={o.name}
                          onChange={(e) => setOptionGroups((arr) => arr.map((x, j) => j === gi ? { ...x, options: x.options.map((y, k) => k === oi ? { ...y, name: e.target.value } : y) } : x))} />
                        <Input className="h-8 w-24" type="number" placeholder="+giá" value={o.priceDelta}
                          onChange={(e) => setOptionGroups((arr) => arr.map((x, j) => j === gi ? { ...x, options: x.options.map((y, k) => k === oi ? { ...y, priceDelta: Number(e.target.value) } : y) } : x))} />
                        <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive" onClick={() => setOptionGroups((arr) => arr.map((x, j) => j === gi ? { ...x, options: x.options.filter((_, k) => k !== oi) } : x))}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    ))}
                    <Button size="sm" variant="ghost" className="text-xs" onClick={() => setOptionGroups((arr) => arr.map((x, j) => j === gi ? { ...x, options: [...x.options, { name: "", priceDelta: 0 }] } : x))}>
                      <Plus className="h-3.5 w-3.5" /> Thêm tuỳ chọn
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <SheetFooter>
          <Button variant="gradient" size="lg" className="w-full" onClick={save} disabled={loading}>
            {loading && <Loader2 className="h-4 w-4 animate-spin" />} {isEdit ? "Lưu thay đổi" : "Thêm món"}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

function initForm(item?: RestaurantMenuItem | null, defaultGroupId?: string) {
  return {
    name: item?.name ?? "",
    description: item?.description ?? "",
    image: item?.image ?? "",
    basePrice: (item?.basePrice ?? "") as number | string,
    groupId: item?.groupId ?? defaultGroupId ?? "",
    isAvailable: item?.isAvailable ?? true,
    isBestSeller: item?.isBestSeller ?? false,
  };
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {children}
    </div>
  );
}
