"use client";

import * as React from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { Bell, Package, Tag, Info, CheckCheck } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger,
} from "@/components/ui/sheet";

interface Noti {
  id: string; type: string; title: string; body: string | null;
  link: string | null; isRead: boolean; createdAt: string;
}

const ICONS: Record<string, React.ElementType> = {
  ORDER_UPDATE: Package, PROMOTION: Tag, SYSTEM: Info,
};

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "vừa xong";
  if (m < 60) return `${m} phút trước`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} giờ trước`;
  return `${Math.floor(h / 24)} ngày trước`;
}

/** Chuông thông báo ở header — chỉ hiện khi đã đăng nhập. */
export function NotificationBell() {
  const { status } = useSession();
  const [open, setOpen] = React.useState(false);
  const [items, setItems] = React.useState<Noti[]>([]);
  const [unread, setUnread] = React.useState(0);

  const load = React.useCallback(async () => {
    try {
      const res = await fetch("/api/notifications");
      const json = await res.json();
      setItems(json.notifications ?? []);
      setUnread(json.unread ?? 0);
    } catch {
      /* im lặng */
    }
  }, []);

  // Tải khi đăng nhập + poll mỗi 25s
  React.useEffect(() => {
    if (status !== "authenticated") return;
    load();
    const t = setInterval(load, 25000);
    return () => clearInterval(t);
  }, [status, load]);

  async function markAllRead() {
    setUnread(0);
    setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
    await fetch("/api/notifications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ all: true }),
    }).catch(() => {});
  }

  if (status !== "authenticated") return null;

  return (
    <Sheet
      open={open}
      onOpenChange={(v) => {
        setOpen(v);
        if (v && unread > 0) markAllRead();
      }}
    >
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="relative rounded-full" aria-label="Thông báo">
          <Bell className="h-5 w-5" />
          {unread > 0 && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-brand px-1 text-[10px] font-bold text-white"
            >
              {unread > 9 ? "9+" : unread}
            </motion.span>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="p-0">
        <SheetHeader className="flex-row items-center justify-between border-b p-5">
          <SheetTitle>Thông báo</SheetTitle>
          {items.some((n) => !n.isRead) && (
            <Button variant="ghost" size="sm" onClick={markAllRead} className="text-xs">
              <CheckCheck className="h-4 w-4" /> Đọc tất cả
            </Button>
          )}
        </SheetHeader>

        <div className="flex-1 overflow-y-auto">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center text-muted-foreground">
              <Bell className="h-10 w-10 opacity-40" />
              <p className="mt-3 text-sm">Chưa có thông báo nào</p>
            </div>
          ) : (
            <ul className="divide-y">
              {items.map((n) => {
                const Icon = ICONS[n.type] ?? Info;
                const content = (
                  <div className={`flex gap-3 p-4 transition-colors hover:bg-accent/50 ${!n.isRead ? "bg-brand/5" : ""}`}>
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold">{n.title}</p>
                      {n.body && <p className="text-sm text-muted-foreground">{n.body}</p>}
                      <p className="mt-0.5 text-xs text-muted-foreground">{timeAgo(n.createdAt)}</p>
                    </div>
                  </div>
                );
                return (
                  <li key={n.id}>
                    {n.link ? (
                      <Link href={n.link} onClick={() => setOpen(false)}>{content}</Link>
                    ) : (
                      content
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
