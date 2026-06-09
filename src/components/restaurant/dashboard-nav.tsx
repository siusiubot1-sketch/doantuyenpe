"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, ClipboardList, UtensilsCrossed, Ticket, Settings, Store, ExternalLink,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/restaurant", label: "Tổng quan", icon: LayoutDashboard, exact: true },
  { href: "/restaurant/don-hang", label: "Đơn hàng", icon: ClipboardList },
  { href: "/restaurant/thuc-don", label: "Thực đơn", icon: UtensilsCrossed },
  { href: "/restaurant/khuyen-mai", label: "Khuyến mãi", icon: Ticket },
  { href: "/restaurant/cai-dat", label: "Cài đặt", icon: Settings },
];

/** Điều hướng dashboard nhà hàng — sidebar trên desktop, thanh ngang trên mobile. */
export function DashboardNav({ restaurantName, slug }: { restaurantName: string; slug?: string }) {
  const pathname = usePathname();
  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(href + "/");

  return (
    <>
      {/* Sidebar desktop */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r bg-card p-4 lg:flex">
        <Link href="/" className="mb-6 flex items-center gap-2 px-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-gradient text-white shadow-brand">
            <UtensilsCrossed className="h-5 w-5" />
          </span>
          <span className="font-display text-lg font-extrabold">Tuyên <span className="text-brand">Food</span></span>
        </Link>

        <div className="mb-4 rounded-2xl bg-muted/60 p-3">
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground"><Store className="h-3.5 w-3.5" /> Nhà hàng</p>
          <p className="mt-0.5 line-clamp-1 font-semibold">{restaurantName}</p>
        </div>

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

        {slug && (
          <Link href={`/nha-hang/${slug}`} className="mt-2 flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-muted-foreground hover:bg-accent">
            <ExternalLink className="h-4 w-4" /> Xem trang khách
          </Link>
        )}
      </aside>

      {/* Thanh ngang mobile */}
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
