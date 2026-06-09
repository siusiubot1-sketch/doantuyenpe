"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Store, Users, Tags, Ticket, Shield, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin", label: "Tổng quan", icon: LayoutDashboard, exact: true },
  { href: "/admin/nha-hang", label: "Nhà hàng", icon: Store },
  { href: "/admin/nguoi-dung", label: "Người dùng", icon: Users },
  { href: "/admin/danh-muc", label: "Danh mục", icon: Tags },
  { href: "/admin/khuyen-mai", label: "Khuyến mãi", icon: Ticket },
];

/** Điều hướng dashboard admin. */
export function AdminNav() {
  const pathname = usePathname();
  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(href + "/");

  return (
    <>
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r bg-card p-4 lg:flex">
        <Link href="/" className="mb-6 flex items-center gap-2 px-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-foreground text-background">
            <Shield className="h-5 w-5" />
          </span>
          <span className="font-display text-lg font-extrabold">Tuyên <span className="text-brand">Food</span> Admin</span>
        </Link>

        <nav className="flex flex-1 flex-col gap-1">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                isActive(item.href, item.exact) ? "bg-brand text-brand-foreground shadow-brand" : "text-muted-foreground hover:bg-accent hover:text-foreground"
              )}
            >
              <item.icon className="h-4.5 w-4.5" /> {item.label}
            </Link>
          ))}
        </nav>

        <Link href="/" className="mt-2 flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-muted-foreground hover:bg-accent">
          <ExternalLink className="h-4 w-4" /> Về trang chủ
        </Link>
      </aside>

      <nav className="no-scrollbar sticky top-0 z-30 flex gap-1 overflow-x-auto border-b bg-card/90 px-3 py-2 backdrop-blur lg:hidden">
        {NAV.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium",
              isActive(item.href, item.exact) ? "bg-brand text-brand-foreground" : "text-muted-foreground hover:bg-accent"
            )}
          >
            <item.icon className="h-4 w-4" /> {item.label}
          </Link>
        ))}
      </nav>
    </>
  );
}
