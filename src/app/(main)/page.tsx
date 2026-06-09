import Link from "next/link";
import { ArrowRight, Clock, Sparkles, Star } from "lucide-react";
import { Hero } from "@/components/home/hero";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RestaurantCard } from "@/components/restaurant-card";
import { BestSellerCard } from "@/components/best-seller-card";
import {
  getCategories,
  getFeaturedRestaurants,
  getBestSellerItems,
} from "@/lib/queries/restaurants";

// Trang chủ lấy dữ liệu thật từ DB -> render động
export const dynamic = "force-dynamic";

const HIGHLIGHTS = [
  { icon: <Clock className="h-5 w-5" />, title: "Giao siêu tốc", desc: "Tài xế gần bạn nhận đơn ngay, giao nóng hổi trong ~25 phút." },
  { icon: <Star className="h-5 w-5" />, title: "Nhà hàng tuyển chọn", desc: "Hơn 500 nhà hàng chất lượng, đánh giá thật từ khách hàng." },
  { icon: <Sparkles className="h-5 w-5" />, title: "Ưu đãi mỗi ngày", desc: "Mã giảm giá, freeship và flash sale liên tục cập nhật." },
];

export default async function HomePage() {
  // Lấy song song; nếu DB chưa seed/chưa kết nối thì trả mảng rỗng (UI vẫn ổn)
  const [categories, featured, bestSellers] = await Promise.all([
    getCategories().catch(() => []),
    getFeaturedRestaurants(6).catch(() => []),
    getBestSellerItems(10).catch(() => []),
  ]);

  return (
    <>
      <Hero />

      {/* Danh mục món */}
      <section className="container py-12">
        <SectionHeader title="Khám phá theo danh mục" subtitle="Bạn đang thèm món gì?" href="/nha-hang" />
        <div className="no-scrollbar -mx-5 flex gap-3 overflow-x-auto px-5 pb-2 sm:grid sm:grid-cols-5 sm:gap-4 sm:overflow-visible lg:grid-cols-8">
          {categories.length > 0
            ? categories.map((c) => (
                <Link
                  key={c.id}
                  href={`/nha-hang?danh-muc=${c.slug}`}
                  className="group flex min-w-[84px] shrink-0 flex-col items-center gap-2"
                >
                  <span className="grid h-20 w-20 place-items-center rounded-2xl bg-card text-3xl shadow-soft transition-all group-hover:-translate-y-1 group-hover:shadow-soft-md">
                    {c.icon}
                  </span>
                  <span className="text-sm font-medium">{c.name}</span>
                </Link>
              ))
            : FALLBACK_CATEGORIES.map((c) => (
                <div key={c.name} className="flex min-w-[84px] shrink-0 flex-col items-center gap-2">
                  <span className="grid h-20 w-20 place-items-center rounded-2xl bg-card text-3xl shadow-soft">
                    {c.icon}
                  </span>
                  <span className="text-sm font-medium">{c.name}</span>
                </div>
              ))}
        </div>
      </section>

      {/* Banner khuyến mãi */}
      <section className="container py-6">
        <div className="relative overflow-hidden rounded-3xl bg-brand-gradient p-8 text-white shadow-brand sm:p-12">
          <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-white/15 blur-2xl" />
          <div className="relative max-w-lg">
            <Badge variant="glass" className="mb-4 text-white">🎉 Ưu đãi thành viên mới</Badge>
            <h3 className="font-display text-3xl font-extrabold sm:text-4xl">Giảm ngay 30% đơn đầu tiên</h3>
            <p className="mt-2 text-white/90">
              Nhập mã <span className="font-bold">NGON30</span> khi thanh toán. Áp dụng cho đơn từ 100.000₫.
            </p>
            <Button asChild size="lg" variant="secondary" className="mt-6">
              <Link href="/nha-hang">Đặt món ngay</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Nhà hàng nổi bật */}
      {featured.length > 0 && (
        <section className="container py-12">
          <SectionHeader title="Nhà hàng nổi bật" subtitle="Được yêu thích nhất tuần này" href="/nha-hang" />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((r) => (
              <RestaurantCard key={r.slug} r={r} />
            ))}
          </div>
        </section>
      )}

      {/* Món bán chạy */}
      {bestSellers.length > 0 && (
        <section className="container py-12">
          <SectionHeader title="Món bán chạy 🔥" subtitle="Cả nghìn người đã đặt" href="/nha-hang" />
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {bestSellers.map((item) => (
              <BestSellerCard key={item.id} item={item} />
            ))}
          </div>
        </section>
      )}

      {/* Vì sao chọn Tuyên Food */}
      <section className="container py-12">
        <div className="grid gap-5 sm:grid-cols-3">
          {HIGHLIGHTS.map((h) => (
            <Card key={h.title} className="border-none bg-muted/40">
              <CardContent className="p-6">
                <span className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-brand/15 text-brand">{h.icon}</span>
                <h3 className="text-lg font-bold">{h.title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{h.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Trạng thái chưa có dữ liệu (DB chưa seed) */}
      {featured.length === 0 && bestSellers.length === 0 && (
        <section className="container pb-12">
          <Card className="border-dashed bg-transparent">
            <CardContent className="flex flex-col items-center gap-2 p-12 text-center">
              <span className="text-4xl">🍽️</span>
              <h3 className="text-lg font-bold">Chưa có dữ liệu nhà hàng</h3>
              <p className="max-w-md text-sm text-muted-foreground">
                Hãy cấu hình <code>DATABASE_URL</code> trong <code>.env</code> rồi chạy{" "}
                <code>npm run db:migrate && npm run db:seed</code> để nạp 5 nhà hàng mẫu.
              </p>
            </CardContent>
          </Card>
        </section>
      )}
    </>
  );
}

function SectionHeader({ title, subtitle, href }: { title: string; subtitle?: string; href: string }) {
  return (
    <div className="mb-6 flex items-end justify-between">
      <div>
        <h2 className="text-2xl font-bold sm:text-3xl">{title}</h2>
        {subtitle && <p className="mt-1 text-muted-foreground">{subtitle}</p>}
      </div>
      <Button asChild variant="ghost" className="hidden shrink-0 sm:inline-flex">
        <Link href={href}>
          Xem tất cả <ArrowRight className="h-4 w-4" />
        </Link>
      </Button>
    </div>
  );
}

const FALLBACK_CATEGORIES = [
  { name: "Cơm", icon: "🍚" },
  { name: "Lẩu", icon: "🍲" },
  { name: "Trà sữa", icon: "🧋" },
  { name: "Bún & Phở", icon: "🍜" },
  { name: "Đồ nướng", icon: "🍢" },
  { name: "Gà rán", icon: "🍗" },
  { name: "Healthy", icon: "🥗" },
  { name: "Tráng miệng", icon: "🍰" },
];
