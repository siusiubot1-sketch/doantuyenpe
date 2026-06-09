"use client";

import * as React from "react";
import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { motion, useAnimationControls } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCart } from "@/lib/store/cart";

/** Nút giỏ hàng ở header: badge số lượng + nảy khi có món bay vào. */
export function CartButton() {
  const totalQty = useCart((s) => s.totalQty());
  const [mounted, setMounted] = React.useState(false);
  const controls = useAnimationControls();

  React.useEffect(() => setMounted(true), []);

  // Nảy badge khi nhận sự kiện cart:bump (phát từ flyToCart)
  React.useEffect(() => {
    const onBump = () =>
      controls.start({ scale: [1, 1.35, 1], transition: { duration: 0.45 } });
    window.addEventListener("cart:bump", onBump);
    return () => window.removeEventListener("cart:bump", onBump);
  }, [controls]);

  return (
    <Button
      asChild
      variant="ghost"
      size="icon"
      id="cart-anchor"
      className="relative rounded-full"
      aria-label="Giỏ hàng"
    >
      <Link href="/gio-hang">
        <ShoppingCart className="h-5 w-5" />
        {mounted && totalQty > 0 && (
          <motion.span animate={controls} className="absolute -right-0.5 -top-0.5">
            <Badge className="h-5 min-w-5 justify-center rounded-full px-1 text-[10px]">
              {totalQty}
            </Badge>
          </motion.span>
        )}
      </Link>
    </Button>
  );
}
