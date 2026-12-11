import { Skeleton } from "@/components/ui/skeleton";

// 이벤트 카드 로딩 자리
export function EventCardSkeleton() {
  return (
    <div className="rounded-2xl bg-card p-4 shadow-md">
      <Skeleton className="aspect-video w-full rounded-2xl" />
      <Skeleton className="mt-3 h-5 w-14 rounded-full" />
      <Skeleton className="mt-2 h-6 w-3/4" />
      <Skeleton className="mt-2 h-4 w-1/2" />
      <Skeleton className="mt-1 h-4 w-2/3" />
    </div>
  );
}

// 이벤트 카드 목록 로딩 자리
export function EventListSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: count }, (_, i) => (
        <EventCardSkeleton key={i} />
      ))}
    </div>
  );
}
