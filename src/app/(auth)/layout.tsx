import Link from "next/link";
import { UtensilsCrossed, Quote } from "lucide-react";

/** Layout xác thực — chia đôi: panel thương hiệu (trái) + form (phải). */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Panel thương hiệu */}
      <div className="relative hidden overflow-hidden bg-brand-gradient p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -right-16 -top-16 h-72 w-72 rounded-full bg-white/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-10 h-80 w-80 rounded-full bg-black/10 blur-3xl" />

        <Link href="/" className="relative flex items-center gap-2">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/20 backdrop-blur">
            <UtensilsCrossed className="h-6 w-6" />
          </span>
          <span className="font-display text-2xl font-extrabold">Tuyên Food</span>
        </Link>

        <div className="relative max-w-md">
          <Quote className="h-10 w-10 opacity-50" />
          <p className="mt-4 font-display text-3xl font-bold leading-snug">
            Đồ ăn ngon, giao tận nơi. Đặt món chỉ với vài chạm.
          </p>
          <p className="mt-4 text-white/80">
            Tham gia cùng hàng nghìn khách hàng đang đặt món mỗi ngày trên Tuyên Food.
          </p>
        </div>

        <div className="relative flex gap-8 text-sm">
          <div>
            <p className="text-2xl font-extrabold">500+</p>
            <p className="text-white/70">Nhà hàng</p>
          </div>
          <div>
            <p className="text-2xl font-extrabold">50k+</p>
            <p className="text-white/70">Khách hàng</p>
          </div>
          <div>
            <p className="text-2xl font-extrabold">4.9★</p>
            <p className="text-white/70">Đánh giá</p>
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="flex flex-col">
        <div className="p-6 lg:hidden">
          <Link href="/" className="flex items-center gap-2">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-brand-gradient text-white shadow-brand">
              <UtensilsCrossed className="h-5 w-5" />
            </span>
            <span className="font-display text-xl font-extrabold">Tuyên Food</span>
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-center p-6 sm:p-10">
          <div className="w-full max-w-sm">{children}</div>
        </div>
      </div>
    </div>
  );
}
