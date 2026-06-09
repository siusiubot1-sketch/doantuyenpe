"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MapPin, Search, UtensilsCrossed } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserMenu } from "@/components/layout/user-menu";
import { CartButton } from "@/components/layout/cart-button";
import { NotificationBell } from "@/components/layout/notification-bell";
import { cn } from "@/lib/utils";

/**
 * Header dạng glassmorphism, dính (sticky) trên đầu trang.
 * Có hiệu ứng đổ bóng tăng dần khi cuộn để tách khỏi nội dung.
 */
export function SiteHeader() {
  const router = useRouter();
  const [scrolled, setScrolled] = React.useState(false);

  function onSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const q = new FormData(e.currentTarget).get("q")?.toString().trim();
    router.push(q ? `/nha-hang?q=${encodeURIComponent(q)}` : "/nha-hang");
  }

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "glass sticky top-0 z-40 w-full border-b transition-shadow duration-300",
        scrolled && "shadow-soft-md"
      )}
    >
      <div className="container flex h-16 items-center gap-3 md:h-18">
        {/* Logo */}
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-brand-gradient text-white shadow-brand">
            <UtensilsCrossed className="h-5 w-5" />
          </span>
          <span className="hidden font-display text-xl font-extrabold tracking-tight sm:block">
            Tuyên <span className="text-brand">Food</span>
          </span>
        </Link>

        {/* Vị trí giao hàng (desktop) */}
        <button className="hidden items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent lg:flex">
          <MapPin className="h-4 w-4 text-brand" />
          <span className="max-w-[160px] truncate">Giao đến: Quận 1, TP.HCM</span>
        </button>

        {/* Thanh tìm kiếm */}
        <form onSubmit={onSearch} className="relative hidden flex-1 md:block">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            name="q"
            placeholder="Tìm món ăn, nhà hàng yêu thích..."
            className="h-11 rounded-full border-transparent bg-muted pl-10 focus-visible:bg-background"
          />
        </form>

        <div className="flex flex-1 items-center justify-end gap-1 md:flex-none">
          <Button variant="ghost" size="icon" className="rounded-full md:hidden" aria-label="Tìm kiếm">
            <Search className="h-5 w-5" />
          </Button>

          <ThemeToggle />

          {/* Chuông thông báo (chỉ hiện khi đăng nhập) */}
          <NotificationBell />

          {/* Giỏ hàng (badge số lượng từ Zustand + hiệu ứng bay vào) */}
          <CartButton />

          <div className="ml-1">
            <UserMenu />
          </div>
        </div>
      </div>
    </header>
  );
}
