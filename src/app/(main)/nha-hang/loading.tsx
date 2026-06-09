import { Skeleton } from "@/components/ui/skeleton";
import { RestaurantGridSkeleton } from "@/components/skeletons";

export default function Loading() {
  return (
    <div className="container py-8">
      <Skeleton className="h-9 w-64" />
      <Skeleton className="mt-2 h-4 w-40" />
      <div className="mt-6 flex gap-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-9 w-24 rounded-full" />
        ))}
      </div>
      <div className="mt-8">
        <RestaurantGridSkeleton count={6} />
      </div>
    </div>
  );
}
