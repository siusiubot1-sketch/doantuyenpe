import Link from "next/link";
import { Home, UtensilsCrossed } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-mesh-warm px-6 text-center">
      <div className="pointer-events-none absolute left-1/4 top-1/4 h-64 w-64 rounded-full bg-brand/10 blur-3xl" />
      <span className="relative grid h-20 w-20 place-items-center rounded-3xl bg-brand-gradient text-white shadow-brand">
        <UtensilsCrossed className="h-9 w-9" />
      </span>
      <h1 className="relative mt-6 font-display text-6xl font-extrabold tracking-tight text-gradient-brand">404</h1>
      <p className="relative mt-2 text-xl font-bold">Không tìm thấy trang</p>
      <p className="relative mt-1 max-w-sm text-muted-foreground">
        Có vẻ món bạn tìm đã “bay” mất rồi. Quay về trang chủ để tiếp tục đặt món ngon nhé!
      </p>
      <Button asChild size="lg" variant="gradient" className="relative mt-6">
        <Link href="/"><Home className="h-4 w-4" /> Về trang chủ</Link>
      </Button>
    </div>
  );
}
