"use client";

import * as React from "react";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useCart } from "@/lib/store/cart";
import { formatVND } from "@/lib/utils";

/** Thanh giỏ hàng nổi ở đáy (mobile-first) — hiện khi giỏ có món. */
export function FloatingCartBar() {
  const items = useCart((s) => s.items);
  const totalQty = useCart((s) => s.totalQty());
  const subtotal = useCart((s) => s.subtotal());
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  const show = mounted && items.length > 0;

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ type: "spring", stiffness: 400, damping: 32 }}
          className="pb-safe fixed inset-x-0 bottom-16 z-30 p-4 lg:bottom-0"
        >
          <Link
            href="/gio-hang"
            className="container flex items-center justify-between gap-3 rounded-2xl bg-brand-gradient px-5 py-3.5 text-white shadow-soft-lg transition-transform active:scale-[0.99]"
          >
            <span className="flex items-center gap-3">
              <span className="relative grid h-10 w-10 place-items-center rounded-xl bg-white/20">
                <ShoppingBag className="h-5 w-5" />
                <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-white px-1 text-[11px] font-bold text-brand">
                  {totalQty}
                </span>
              </span>
              <span className="font-semibold">Xem giỏ hàng</span>
            </span>
            <span className="font-bold">{formatVND(subtotal)}</span>
          </Link>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
