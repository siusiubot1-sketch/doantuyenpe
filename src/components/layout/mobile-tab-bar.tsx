"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, UtensilsCrossed, ShoppingCart, ClipboardList, User } from "lucide-react";
import { useCart } from "@/lib/store/cart";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/", label: "Trang chủ", icon: Home, exact: true },
  { href: "/nha-hang", label: "Nhà hàng", icon: UtensilsCrossed },
  { href: "/gio-hang", label: "Giỏ", icon: ShoppingCart, cart: true },
  { href: "/don-hang", label: "Đơn", icon: ClipboardList },
  { href: "/tai-khoan", label: "Tôi", icon: User },
];

/** Thanh điều hướng dưới cùng cho mobile (ẩn trên desktop). */
export function MobileTabBar() {
  const pathname = usePathname();
  const totalQty = useCart((s) => s.totalQty());
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  // Ẩn ở khu vực dashboard
  if (pathname.startsWith("/admin") || pathname.startsWith("/restaurant")) return null;

  return (
    <nav className="glass pb-safe fixed inset-x-0 bottom-0 z-30 flex border-t lg:hidden">
      {TABS.map((t) => {
        const active = t.exact ? pathname === t.href : pathname.startsWith(t.href);
        return (
          <Link
            key={t.href}
            href={t.href}
            className={cn(
              "relative flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[10px] font-medium transition-colors",
              active ? "text-brand" : "text-muted-foreground"
            )}
          >
            <span className="relative">
              <t.icon className="h-5 w-5" />
              {t.cart && mounted && totalQty > 0 && (
                <span className="absolute -right-2 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-brand px-1 text-[9px] font-bold text-white">
                  {totalQty}
                </span>
              )}
            </span>
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
