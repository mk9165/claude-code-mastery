import { Lock, Pencil } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { DeleteEventButton } from "@/components/events/delete-event-button";
import { EventCover } from "@/components/events/event-cover";
import { EventInfo } from "@/components/events/event-info";
import { EventStatusBadge } from "@/components/events/event-status-badge";
import { InviteShare } from "@/components/events/invite-share";
import { ParticipantList } from "@/components/events/participant-list";
import { ParticipantsLive } from "@/components/events/participants-live";
import { EventDetailSkeleton } from "@/components/skeletons/event-detail-skeleton";
import { Button } from "@/components/ui/button";
import { getEventDetail, getViewerRole } from "@/lib/data/events";

// 이벤트 상세 페이지 (F001, F002, F003, F005, F006, F008)
// 주최자(host)는 공유·수정·삭제, 참여자(participant)는 읽기 전용, 그 외(guest)는 안내만 본다.
// cacheComponents 규칙: params는 Suspense 안의 async 컴포넌트에서 읽는다.
export default function EventDetailPage({
  params,
}: PageProps<"/events/[eventId]">) {
  return (
    <Suspense fallback={<EventDetailSkeleton />}>
      <EventDetailView params={params} />
    </Suspense>
  );
}

async function EventDetailView({
  params,
}: {
  params: PageProps<"/events/[eventId]">["params"];
}) {
  const { eventId } = await params;
  const [event, role] = await Promise.all([
    getEventDetail(eventId),
    getViewerRole(eventId),
  ]);

  // 참여하지 않은 이벤트는 RLS로 조회되지 않으므로(event=null) 권한 안내를 먼저 보여 준다
  if (role === "guest") {
    return (
      <div className="flex flex-col items-center gap-4 px-6 py-16 text-center">
        <Lock className="size-10 text-muted-foreground" aria-hidden />
        <div className="space-y-1">
          <p className="font-semibold">참여한 사람만 볼 수 있는 이벤트예요</p>
          <p className="text-sm text-muted-foreground">
            주최자에게 받은 초대 링크로 참여해 주세요.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/events">내 이벤트로 돌아가기</Link>
        </Button>
      </div>
    );
  }

  if (!event) notFound();
  const isHost = role === "host";

  return (
    <article className="space-y-6 py-4">
      <EventCover src={event.coverImageUrl} seed={event.id} />

      <header className="space-y-2">
        <div className="flex items-center gap-2">
          <EventStatusBadge status={event.status} />
          <span className="text-xs font-medium text-primary">
            {isHost ? "내가 주최" : "참여 중"}
          </span>
        </div>
        <h1 className="text-2xl font-bold">{event.title}</h1>
        <p className="text-sm text-muted-foreground">주최 {event.host.name}</p>
      </header>

      <EventInfo event={event} />

      {isHost ? (
        <InviteShare inviteCode={event.inviteCode} eventTitle={event.title} />
      ) : null}

      <section aria-labelledby="participants" className="space-y-2">
        <h2 id="participants" className="text-lg font-bold">
          참여자 <span className="text-primary">{event.participantCount}</span>
          명
        </h2>
        <ParticipantList participants={event.participants} canManage={isHost} />
        <ParticipantsLive eventId={event.id} />
      </section>

      {isHost ? (
        <div className="flex gap-2">
          <Button asChild variant="secondary" size="lg" className="flex-1">
            <Link href={`/events/${event.id}/edit`}>
              <Pencil />
              이벤트 수정
            </Link>
          </Button>
          <DeleteEventButton eventId={event.id} />
        </div>
      ) : null}
    </article>
  );
}
