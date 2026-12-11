import { Skeleton } from "@/components/ui/skeleton";

// 이벤트 상세 로딩 자리
export function EventDetailSkeleton() {
  return (
    <div className="space-y-4 py-4">
      <Skeleton className="aspect-video w-full rounded-2xl" />
      <Skeleton className="h-5 w-14 rounded-full" />
      <Skeleton className="h-8 w-3/4" />
      <Skeleton className="h-4 w-1/2" />
      <Skeleton className="h-4 w-2/3" />
      <Skeleton className="h-24 w-full rounded-2xl" />
      {Array.from({ length: 3 }, (_, i) => (
        <div key={i} className="flex items-center gap-3">
          <Skeleton className="size-8 rounded-full" />
          <Skeleton className="h-4 w-32" />
        </div>
      ))}
    </div>
  );
}
