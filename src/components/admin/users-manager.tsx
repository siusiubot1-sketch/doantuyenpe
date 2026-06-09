"use client";

import * as React from "react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

type Role = "CUSTOMER" | "RESTAURANT" | "ADMIN" | "RIDER";
interface Row {
  id: string; name: string | null; email: string; role: Role; image: string | null;
  createdAt: string | Date; _count: { orders: number };
}

const ROLE_LABEL: Record<Role, string> = {
  CUSTOMER: "Khách hàng", RESTAURANT: "Nhà hàng", ADMIN: "Quản trị", RIDER: "Tài xế",
};

export function UsersManager({ initial, currentUserId }: { initial: Row[]; currentUserId: string }) {
  const [rows, setRows] = React.useState<Row[]>(initial);

  async function changeRole(id: string, role: Role) {
    setRows((arr) => arr.map((r) => (r.id === id ? { ...r, role } : r)));
    const res = await fetch(`/api/admin/users/${id}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ role }),
    });
    const json = await res.json();
    if (!res.ok) { toast.error(json.error ?? "Thất bại"); }
    else toast.success("Đã đổi vai trò");
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-extrabold tracking-tight">Người dùng</h1>
        <p className="text-muted-foreground">{rows.length} tài khoản · quản lý vai trò</p>
      </div>

      <Card>
        <CardContent className="divide-y p-0">
          {rows.map((u) => {
            const initials = u.name?.split(" ").map((w) => w[0]).slice(-2).join("").toUpperCase() ?? "U";
            const isSelf = u.id === currentUserId;
            return (
              <div key={u.id} className="flex items-center gap-3 p-4">
                <Avatar className="h-10 w-10">
                  {u.image && <AvatarImage src={u.image} alt="" />}
                  <AvatarFallback>{initials}</AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2 font-semibold">
                    {u.name ?? "Người dùng"}
                    {isSelf && <Badge variant="secondary" className="text-[10px]">Bạn</Badge>}
                  </p>
                  <p className="truncate text-sm text-muted-foreground">{u.email} · {u._count.orders} đơn</p>
                </div>
                <select
                  value={u.role}
                  disabled={isSelf}
                  onChange={(e) => changeRole(u.id, e.target.value as Role)}
                  className="h-9 rounded-xl border border-input bg-background px-3 text-sm disabled:opacity-50"
                >
                  {(Object.keys(ROLE_LABEL) as Role[]).map((r) => (
                    <option key={r} value={r}>{ROLE_LABEL[r]}</option>
                  ))}
                </select>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
