import { ShieldAlert } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { EventForm } from "@/components/events/event-form";
import { PageHeader } from "@/components/layout/page-header";
import { EventDetailSkeleton } from "@/components/skeletons/event-detail-skeleton";
import { Button } from "@/components/ui/button";
import { getEventDetail, getViewerRole } from "@/lib/data/events";
import { toDateTimeLocal } from "@/lib/format";

// 이벤트 수정 페이지 (F006, F009, 주최자 전용)
// cacheComponents 규칙: params는 Suspense 안의 async 컴포넌트에서 읽는다.
export default function EditEventPage({
  params,
}: PageProps<"/events/[eventId]/edit">) {
  return (
    <>
      <PageHeader title="이벤트 수정" />
      <Suspense fallback={<EventDetailSkeleton />}>
        <EditEventSection params={params} />
      </Suspense>
    </>
  );
}

async function EditEventSection({
  params,
}: {
  params: PageProps<"/events/[eventId]/edit">["params"];
}) {
  const { eventId } = await params;
  const [event, role] = await Promise.all([
    getEventDetail(eventId),
    getViewerRole(eventId),
  ]);

  // 주최자가 아니면 RLS로 조회되지 않을 수 있으므로(event=null) 권한 안내를 먼저 보여 준다
  if (role !== "host") {
    return (
      <div className="flex flex-col items-center gap-4 rounded-2xl border px-6 py-12 text-center">
        <ShieldAlert className="size-10 text-muted-foreground" aria-hidden />
        <div className="space-y-1">
          <p className="font-semibold">수정 권한이 없어요</p>
          <p className="text-sm text-muted-foreground">
            이벤트는 주최자만 수정할 수 있어요.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href={`/events/${eventId}`}>이벤트로 돌아가기</Link>
        </Button>
      </div>
    );
  }

  if (!event) notFound();

  return (
    <EventForm
      mode="edit"
      eventId={event.id}
      defaultCoverUrl={event.coverImageUrl}
      defaultValues={{
        title: event.title,
        description: event.description ?? "",
        location: event.location,
        eventDate: toDateTimeLocal(event.eventDate),
      }}
    />
  );
}
