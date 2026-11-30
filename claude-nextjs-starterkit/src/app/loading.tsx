import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div
      role="status"
      aria-label="불러오는 중"
      className="mx-auto max-w-5xl space-y-4 px-4 py-16"
    >
      <Skeleton className="h-10 w-1/2" />
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-64" />
    </div>
  );
}
