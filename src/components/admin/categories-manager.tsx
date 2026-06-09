"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Pencil } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Cat { id: string; name: string; icon: string | null; _count: { restaurants: number } }

export function CategoriesManager({ initial }: { initial: Cat[] }) {
  const router = useRouter();
  const [name, setName] = React.useState("");
  const [icon, setIcon] = React.useState("");

  async function add() {
    if (!name.trim()) return toast.error("Nhập tên danh mục");
    const res = await fetch("/api/admin/categories", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: name.trim(), icon: icon.trim() }),
    });
    const json = await res.json();
    if (!res.ok) { toast.error(json.error ?? "Thất bại"); return; }
    toast.success("Đã thêm danh mục");
    setName(""); setIcon("");
    router.refresh();
  }

  async function rename(c: Cat) {
    const newName = prompt("Tên mới:", c.name);
    if (!newName || newName === c.name) return;
    const newIcon = prompt("Emoji/icon:", c.icon ?? "") ?? c.icon ?? "";
    const res = await fetch(`/api/admin/categories/${c.id}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newName, icon: newIcon }),
    });
    if (res.ok) { toast.success("Đã cập nhật"); router.refresh(); } else toast.error("Thất bại");
  }

  async function remove(c: Cat) {
    if (!confirm(`Xoá danh mục "${c.name}"?`)) return;
    const res = await fetch(`/api/admin/categories/${c.id}`, { method: "DELETE" });
    if (res.ok) { toast.success("Đã xoá"); router.refresh(); } else toast.error("Thất bại");
  }

  return (
    <div className="max-w-3xl space-y-5">
      <div>
        <h1 className="font-display text-2xl font-extrabold tracking-tight">Danh mục toàn hệ thống</h1>
        <p className="text-muted-foreground">Quản lý danh mục món ăn hiển thị cho khách</p>
      </div>

      <Card><CardContent className="flex gap-2 p-3">
        <Input className="w-20 text-center text-lg" placeholder="🍜" value={icon} onChange={(e) => setIcon(e.target.value)} />
        <Input placeholder="Tên danh mục (vd: Mì cay)" value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add()} />
        <Button variant="gradient" onClick={add}><Plus className="h-4 w-4" /> Thêm</Button>
      </CardContent></Card>

      <div className="grid gap-3 sm:grid-cols-2">
        {initial.map((c) => (
          <Card key={c.id}>
            <CardContent className="flex items-center gap-3 p-4">
              <span className="grid h-12 w-12 place-items-center rounded-xl bg-muted text-2xl">{c.icon}</span>
              <div className="flex-1">
                <p className="font-semibold">{c.name}</p>
                <p className="text-xs text-muted-foreground">{c._count.restaurants} nhà hàng</p>
              </div>
              <Button size="icon" variant="ghost" onClick={() => rename(c)}><Pencil className="h-4 w-4" /></Button>
              <Button size="icon" variant="ghost" className="text-destructive" onClick={() => remove(c)}><Trash2 className="h-4 w-4" /></Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
