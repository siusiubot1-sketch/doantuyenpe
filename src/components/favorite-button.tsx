"use client";

import * as React from "react";
import { Heart } from "lucide-react";
import { motion } from "framer-motion";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { useFavorites } from "@/lib/store/favorites";
import { cn } from "@/lib/utils";

/**
 * Nút yêu thích — lưu thật vào DB qua useFavorites (toggle lạc quan).
 * Chưa đăng nhập -> nhắc đăng nhập.
 */
export function FavoriteButton({
  restaurantId,
  menuItemId,
  className,
  size = 18,
}: {
  restaurantId?: string;
  menuItemId?: string;
  className?: string;
  size?: number;
}) {
  const { status } = useSession();
  const load = useFavorites((s) => s.load);
  const toggle = useFavorites((s) => s.toggle);
  // Đọc theo set để re-render khi thay đổi
  const active = useFavorites((s) =>
    restaurantId ? s.restaurantIds.has(restaurantId) : menuItemId ? s.menuItemIds.has(menuItemId) : false
  );

  React.useEffect(() => {
    if (status === "authenticated") load();
  }, [status, load]);

  async function onClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (status !== "authenticated") {
      toast.error("Vui lòng đăng nhập để lưu yêu thích");
      return;
    }
    const nowActive = await toggle({ restaurantId, menuItemId });
    toast.success(nowActive ? "Đã thêm vào yêu thích ❤️" : "Đã bỏ khỏi yêu thích");
  }

  return (
    <button
      type="button"
      aria-label={active ? "Bỏ yêu thích" : "Thêm yêu thích"}
      onClick={onClick}
      className={cn(
        "grid place-items-center rounded-full bg-card/90 p-2 shadow-soft backdrop-blur transition-colors hover:bg-card",
        className
      )}
    >
      <motion.span whileTap={{ scale: 0.8 }} animate={active ? { scale: [1, 1.3, 1] } : {}}>
        <Heart
          style={{ width: size, height: size }}
          className={cn("transition-colors", active ? "fill-brand text-brand" : "text-muted-foreground")}
        />
      </motion.span>
    </button>
  );
}
