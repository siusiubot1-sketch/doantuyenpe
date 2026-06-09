"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2, FolderPlus, Tag } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { ItemEditor } from "@/components/restaurant/item-editor";
import { formatVND } from "@/lib/utils";
import type { RestaurantMenuGroup, RestaurantMenuItem } from "@/lib/queries/restaurant-admin";

interface Props {
  groups: RestaurantMenuGroup[];
  ungrouped: RestaurantMenuItem[];
}

export function MenuManager({ groups, ungrouped }: Props) {
  const router = useRouter();
  const [editorOpen, setEditorOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<RestaurantMenuItem | null>(null);
  const [defaultGroup, setDefaultGroup] = React.useState<string | undefined>();
  const [addingGroup, setAddingGroup] = React.useState(false);
  const [groupName, setGroupName] = React.useState("");
  const [avail, setAvail] = React.useState<Record<string, boolean>>(() => {
    const m: Record<string, boolean> = {};
    [...groups.flatMap((g) => g.items), ...ungrouped].forEach((it) => (m[it.id] = it.isAvailable));
    return m;
  });

  const groupOptions = groups.map((g) => ({ id: g.id, name: g.name }));

  function openCreate(groupId?: string) {
    setEditing(null);
    setDefaultGroup(groupId);
    setEditorOpen(true);
  }
  function openEdit(item: RestaurantMenuItem) {
    setEditing(item);
    setDefaultGroup(undefined);
    setEditorOpen(true);
  }

  async function toggleAvail(id: string, value: boolean) {
    setAvail((m) => ({ ...m, [id]: value }));
    const res = await fetch(`/api/restaurant/menu/items/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isAvailable: value }),
    });
    if (!res.ok) {
      setAvail((m) => ({ ...m, [id]: !value }));
      toast.error("Không cập nhật được");
    } else {
      toast.success(value ? "Đã bật còn hàng" : "Đã đánh dấu hết hàng");
    }
  }

  async function deleteItem(item: RestaurantMenuItem) {
    if (!confirm(`Xoá món "${item.name}"?`)) return;
    const res = await fetch(`/api/restaurant/menu/items/${item.id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Đã xoá món");
      router.refresh();
    } else toast.error("Xoá thất bại");
  }

  async function addGroup() {
    if (!groupName.trim()) return;
    const res = await fetch("/api/restaurant/menu/groups", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: groupName.trim() }),
    });
    if (res.ok) {
      toast.success("Đã thêm nhóm");
      setGroupName("");
      setAddingGroup(false);
      router.refresh();
    } else toast.error("Thêm nhóm thất bại");
  }

  async function renameGroup(id: string, current: string) {
    const name = prompt("Tên nhóm mới:", current);
    if (!name || name === current) return;
    const res = await fetch(`/api/restaurant/menu/groups/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    if (res.ok) { toast.success("Đã đổi tên"); router.refresh(); } else toast.error("Thất bại");
  }

  async function deleteGroup(id: string, name: string) {
    if (!confirm(`Xoá nhóm "${name}"? Món trong nhóm sẽ chuyển về "Chưa phân loại".`)) return;
    const res = await fetch(`/api/restaurant/menu/groups/${id}`, { method: "DELETE" });
    if (res.ok) { toast.success("Đã xoá nhóm"); router.refresh(); } else toast.error("Thất bại");
  }

  const sections = [
    ...groups.map((g) => ({ id: g.id, name: g.name, items: g.items, real: true })),
    ...(ungrouped.length ? [{ id: "__none__", name: "Chưa phân loại", items: ungrouped, real: false }] : []),
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight">Thực đơn</h1>
          <p className="text-muted-foreground">Quản lý nhóm món, món ăn, biến thể & topping</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setAddingGroup((v) => !v)}>
            <FolderPlus className="h-4 w-4" /> Thêm nhóm
          </Button>
          <Button variant="gradient" onClick={() => openCreate()}>
            <Plus className="h-4 w-4" /> Thêm món
          </Button>
        </div>
      </div>

      {addingGroup && (
        <Card>
          <CardContent className="flex gap-2 p-3">
            <Input placeholder="Tên nhóm mới (vd: Món chính)" value={groupName} onChange={(e) => setGroupName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addGroup()} />
            <Button onClick={addGroup}>Lưu</Button>
          </CardContent>
        </Card>
      )}

      {sections.length === 0 && (
        <Card><CardContent className="p-10 text-center text-muted-foreground">Chưa có món nào. Bấm “Thêm món” để bắt đầu.</CardContent></Card>
      )}

      {sections.map((sec) => (
        <Card key={sec.id}>
          <CardContent className="p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-lg font-bold">{sec.name} <span className="text-sm font-normal text-muted-foreground">({sec.items.length})</span></h2>
              {sec.real && (
                <div className="flex gap-1">
                  <Button size="sm" variant="ghost" onClick={() => openCreate(sec.id)}><Plus className="h-4 w-4" /></Button>
                  <Button size="sm" variant="ghost" onClick={() => renameGroup(sec.id, sec.name)}><Pencil className="h-4 w-4" /></Button>
                  <Button size="sm" variant="ghost" className="text-destructive" onClick={() => deleteGroup(sec.id, sec.name)}><Trash2 className="h-4 w-4" /></Button>
                </div>
              )}
            </div>

            <div className="divide-y">
              {sec.items.map((it) => (
                <div key={it.id} className="flex items-center gap-3 py-3">
                  {it.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={it.image} alt="" className="h-14 w-14 shrink-0 rounded-xl object-cover" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 font-semibold">
                      {it.name}
                      {it.isBestSeller && <Badge variant="warning" className="gap-0.5 px-1.5"><Tag className="h-3 w-3" /></Badge>}
                    </p>
                    <p className="text-sm text-brand">{formatVND(it.basePrice)}</p>
                    {(it.variants.length > 0 || it.optionGroups.length > 0) && (
                      <p className="text-xs text-muted-foreground">
                        {it.variants.length > 0 && `${it.variants.length} biến thể`}
                        {it.variants.length > 0 && it.optionGroups.length > 0 && " · "}
                        {it.optionGroups.length > 0 && `${it.optionGroups.length} nhóm topping`}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex flex-col items-center">
                      <Switch checked={avail[it.id] ?? it.isAvailable} onCheckedChange={(v) => toggleAvail(it.id, v)} aria-label="Còn hàng" />
                      <span className="mt-1 text-[10px] text-muted-foreground">{(avail[it.id] ?? it.isAvailable) ? "Còn" : "Hết"}</span>
                    </div>
                    <Button size="icon" variant="ghost" onClick={() => openEdit(it)}><Pencil className="h-4 w-4" /></Button>
                    <Button size="icon" variant="ghost" className="text-destructive" onClick={() => deleteItem(it)}><Trash2 className="h-4 w-4" /></Button>
                  </div>
                </div>
              ))}
              {sec.items.length === 0 && <p className="py-3 text-sm text-muted-foreground">Nhóm này chưa có món.</p>}
            </div>
          </CardContent>
        </Card>
      ))}

      <ItemEditor open={editorOpen} onOpenChange={setEditorOpen} groups={groupOptions} item={editing} defaultGroupId={defaultGroup} />
    </div>
  );
}
