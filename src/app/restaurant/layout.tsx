import Link from "next/link";
import { Store } from "lucide-react";
import { requireRestaurantContext } from "@/lib/restaurant-auth";
import { DashboardNav } from "@/components/restaurant/dashboard-nav";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";

export const dynamic = "force-dynamic";

export default async function RestaurantLayout({ children }: { children: React.ReactNode }) {
  const { restaurant } = await requireRestaurantContext();

  // Tài khoản RESTAURANT chưa được gán nhà hàng
  if (!restaurant) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center p-6 text-center">
        <span className="grid h-16 w-16 place-items-center rounded-2xl bg-muted text-2xl">
          <Store className="h-7 w-7 text-muted-foreground" />
        </span>
        <h1 className="mt-4 font-display text-2xl font-extrabold">Chưa có nhà hàng</h1>
        <p className="mt-2 max-w-sm text-muted-foreground">
          Tài khoản của bạn chưa được gán nhà hàng nào. Vui lòng liên hệ quản trị viên hoặc đăng ký
          bán hàng.
        </p>
        <Button asChild variant="gradient" className="mt-5">
          <Link href="/">Về trang chủ</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-muted/20">
      <DashboardNav restaurantName={restaurant.name} slug={restaurant.slug} />
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar (desktop) */}
        <header className="hidden h-16 items-center justify-between border-b bg-card px-6 lg:flex">
          <p className="text-sm text-muted-foreground">Bảng điều khiển nhà hàng</p>
          <ThemeToggle />
        </header>
        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
