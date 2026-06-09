"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Star, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

/** Form đánh giá đơn đã hoàn tất (chỉ hiện khi COMPLETED & chưa đánh giá). */
export function ReviewForm({ orderId, restaurantName }: { orderId: string; restaurantName: string }) {
  const router = useRouter();
  const [rating, setRating] = React.useState(0);
  const [hover, setHover] = React.useState(0);
  const [comment, setComment] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [done, setDone] = React.useState(false);

  async function submit() {
    if (rating === 0) return toast.error("Vui lòng chọn số sao");
    setLoading(true);
    try {
      const res = await fetch(`/api/orders/${orderId}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating, comment: comment.trim() || undefined }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error ?? "Gửi đánh giá thất bại");
        return;
      }
      setDone(true);
      toast.success("Cảm ơn bạn đã đánh giá! ⭐");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <Card className="mt-5 border-mint/30 bg-mint/5">
        <CardContent className="p-6 text-center">
          <p className="font-semibold text-mint-700 dark:text-mint-300">⭐ Đã gửi đánh giá. Cảm ơn bạn!</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="mt-5">
      <CardContent className="p-5">
        <h3 className="font-display text-lg font-bold">Đánh giá {restaurantName}</h3>
        <p className="text-sm text-muted-foreground">Trải nghiệm của bạn thế nào?</p>

        <div className="mt-3 flex gap-1.5">
          {[1, 2, 3, 4, 5].map((i) => (
            <button
              key={i}
              type="button"
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(0)}
              onClick={() => setRating(i)}
              aria-label={`${i} sao`}
            >
              <Star
                className={cn(
                  "h-9 w-9 transition-all",
                  (hover || rating) >= i ? "scale-110 fill-warning text-warning" : "text-muted-foreground/30"
                )}
              />
            </button>
          ))}
        </div>

        <Textarea
          className="mt-3"
          placeholder="Chia sẻ cảm nhận của bạn về món ăn, đóng gói, giao hàng..."
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />

        <Button variant="gradient" className="mt-3 w-full" onClick={submit} disabled={loading}>
          {loading && <Loader2 className="h-4 w-4 animate-spin" />} Gửi đánh giá
        </Button>
      </CardContent>
    </Card>
  );
}
