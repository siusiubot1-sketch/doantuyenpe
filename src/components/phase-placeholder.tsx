import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

/** Khung "sẽ hoàn thiện ở Phase sau" — dùng tạm cho các route chưa build. */
export function PhasePlaceholder({
  emoji = "🚧",
  title,
  phase,
  description,
}: {
  emoji?: string;
  title: string;
  phase: string;
  description: string;
}) {
  return (
    <div className="container flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <span className="text-6xl">{emoji}</span>
      <Badge variant="secondary" className="mt-5">
        {phase}
      </Badge>
      <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight">{title}</h1>
      <p className="mt-2 max-w-md text-muted-foreground">{description}</p>
      <Button asChild variant="outline" className="mt-6">
        <Link href="/">
          <ArrowLeft className="h-4 w-4" /> Về trang chủ
        </Link>
      </Button>
    </div>
  );
}
