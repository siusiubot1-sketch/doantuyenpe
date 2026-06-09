import { cn } from "@/lib/utils";

/** Skeleton — khối chờ tải có hiệu ứng shimmer (định nghĩa trong globals.css). */
function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("skeleton", className)} {...props} />;
}

export { Skeleton };
