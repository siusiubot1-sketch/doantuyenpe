"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Search, Star, Timer, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

/** Hero trang chủ — mesh gradient ấm, tiêu đề lớn, thanh tìm kiếm nổi, ảnh món parallax nhẹ. */
export function Hero() {
  return (
    <section className="relative overflow-hidden bg-mesh-warm">
      {/* Khối trang trí mờ phía sau */}
      <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-brand/20 blur-3xl" />
      <div className="pointer-events-none absolute -right-20 bottom-0 h-72 w-72 rounded-full bg-mint/20 blur-3xl" />

      <div className="container relative grid items-center gap-10 py-16 md:grid-cols-2 md:py-24">
        <div>
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          >
            <Badge variant="glass" className="mb-5 gap-1.5 px-3 py-1.5 text-sm">
              <Truck className="h-4 w-4 text-brand" /> Giao nhanh trong 30 phút
            </Badge>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
            className="font-display text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl"
          >
            Đói bụng?{" "}
            <span className="text-gradient-brand">Tuyên Food</span>
            <br /> giao tận cửa cho bạn.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.12 }}
            className="mt-5 max-w-md text-lg text-muted-foreground"
          >
            Hàng nghìn món ăn từ những nhà hàng tốt nhất quanh bạn. Đặt món chỉ với
            vài chạm, theo dõi đơn theo thời gian thực.
          </motion.p>

          {/* Thanh tìm kiếm nổi (glass) */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.18 }}
            className="mt-7 flex max-w-md gap-2 rounded-2xl border bg-card/80 p-2 shadow-soft-lg backdrop-blur-xl"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Bạn muốn ăn gì hôm nay?"
                className="h-12 border-transparent bg-transparent pl-10 shadow-none focus-visible:ring-0"
              />
            </div>
            <Button asChild size="lg" variant="gradient" className="h-12">
              <Link href="/nha-hang">Tìm món</Link>
            </Button>
          </motion.div>

          {/* Số liệu tin cậy */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.28 }}
            className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3"
          >
            <Stat icon={<Star className="h-4 w-4 fill-warning text-warning" />} value="4.9/5" label="Đánh giá" />
            <Stat icon={<Truck className="h-4 w-4 text-brand" />} value="500+" label="Nhà hàng" />
            <Stat icon={<Timer className="h-4 w-4 text-mint" />} value="~25 phút" label="Giao trung bình" />
          </motion.div>
        </div>

        {/* Ảnh hero parallax nhẹ */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="relative hidden md:block"
        >
          <div className="relative aspect-square overflow-hidden rounded-3xl shadow-soft-lg">
            {/* Dùng <img> để không phụ thuộc cấu hình next/image khi xem nhanh */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=900&q=80"
              alt="Món ăn hấp dẫn"
              className="h-full w-full object-cover"
            />
          </div>

          {/* Thẻ nổi 1 */}
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -left-6 top-10 flex items-center gap-3 rounded-2xl border bg-card p-3 shadow-soft-lg"
          >
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-mint/15 text-xl">🥗</span>
            <div>
              <p className="text-sm font-bold">Đơn đã giao!</p>
              <p className="text-xs text-muted-foreground">Đúng giờ, nóng hổi</p>
            </div>
          </motion.div>

          {/* Thẻ nổi 2 */}
          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
            className="absolute -bottom-4 right-2 flex items-center gap-3 rounded-2xl border bg-card p-3 shadow-soft-lg"
          >
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand/15 text-xl">🔥</span>
            <div>
              <p className="text-sm font-bold">Giảm 30%</p>
              <p className="text-xs text-muted-foreground">Mã NGON30</p>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

function Stat({ icon, value, label }: { icon: React.ReactNode; value: string; label: string }) {
  return (
    <div className="flex items-center gap-2">
      {icon}
      <div className="leading-tight">
        <p className="font-bold">{value}</p>
        <p className="text-xs text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}
