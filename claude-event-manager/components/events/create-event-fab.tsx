import { Plus } from "lucide-react";
import Link from "next/link";

// "+ 새 이벤트 만들기" 플로팅 버튼. 모바일 셸(max-w-md) 오른쪽, 하단 내비(h-16) 위에 띄운다.
export function CreateEventFab() {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-20 z-30 mx-auto flex max-w-md justify-end px-4">
      <Link
        href="/events/new"
        aria-label="새 이벤트 만들기"
        className="pointer-events-auto flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform hover:scale-105 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-hidden"
      >
        <Plus className="size-7" aria-hidden />
      </Link>
    </div>
  );
}
