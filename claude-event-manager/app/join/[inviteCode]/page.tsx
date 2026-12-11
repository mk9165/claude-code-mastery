import { CalendarDays, CheckCircle2, Mail, MapPin, Users } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { EventCover } from "@/components/events/event-cover";
import { EventStatusBadge } from "@/components/events/event-status-badge";
import { JoinEventButton } from "@/components/events/join-event-button";
import {
  AuthDivider,
  GoogleSignInButton,
} from "@/components/google-sign-in-button";
import { EventDetailSkeleton } from "@/components/skeletons/event-detail-skeleton";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/user-avatar";
import { withNext } from "@/lib/auth-redirect";
import { getEventByInviteCode, getViewerRole } from "@/lib/data/events";
import { getViewer } from "@/lib/data/viewer";
import { formatEventDate } from "@/lib/format";

// 초대 링크 참여 페이지 (F002, F004, F010). 비로그인 접근 허용, 하단 내비 없음.
// cacheComponents 규칙: params·세션은 Suspense 안의 async 컴포넌트에서 읽는다.
export default function JoinEventPage({
  params,
}: PageProps<"/join/[inviteCode]">) {
  return (
    <main className="mx-auto min-h-dvh max-w-md px-4 pb-10">
      <header className="flex h-14 items-center">
        <Link href="/" className="text-lg font-bold text-primary">
          Gather
        </Link>
      </header>
      <Suspense fallback={<EventDetailSkeleton />}>
        <InvitePreview params={params} />
      </Suspense>
    </main>
  );
}

async function InvitePreview({
  params,
}: {
  params: PageProps<"/join/[inviteCode]">["params"];
}) {
  const { inviteCode } = await params;
  const event = await getEventByInviteCode(inviteCode);
  if (!event) notFound();

  const [viewer, role] = await Promise.all([
    getViewer(),
    getViewerRole(event.id),
  ]);

  return (
    <article className="space-y-6">
      <p className="text-center text-sm text-muted-foreground">
        <span className="font-semibold text-foreground">{event.host.name}</span>
        님이 이벤트에 초대했어요
      </p>

      <div className="rounded-2xl bg-card p-4 shadow-md">
        <EventCover src={event.coverImageUrl} seed={event.id} />
        <div className="mt-3">
          <EventStatusBadge status={event.status} />
        </div>
        <h1 className="mt-2 text-2xl font-bold">{event.title}</h1>
        <ul className="mt-3 space-y-2 text-sm">
          <li className="flex items-center gap-2">
            <CalendarDays className="size-5 text-primary" aria-hidden />
            {formatEventDate(event.eventDate)}
          </li>
          <li className="flex items-center gap-2">
            <MapPin className="size-5 text-primary" aria-hidden />
            {event.location}
          </li>
          <li className="flex items-center gap-2">
            <Users className="size-5 text-primary" aria-hidden />
            {event.participantCount}명 참여 중
          </li>
        </ul>
        <div className="mt-4 flex items-center gap-3 border-t pt-4">
          <UserAvatar user={event.host} />
          <div className="text-sm">
            <p className="font-medium">{event.host.name}</p>
            <p className="text-muted-foreground">주최자</p>
          </div>
        </div>
      </div>

      {!viewer ? (
        <div className="space-y-3">
          <p className="text-center text-sm text-muted-foreground">
            로그인하면 이 페이지로 돌아와 바로 참여할 수 있어요
          </p>
          {/* 로그인·가입 후 이 초대 페이지로 돌아오도록 next를 넘긴다 */}
          <GoogleSignInButton
            label="Google로 참여하기"
            className="h-12 w-full text-base"
            next={`/join/${inviteCode}`}
          />
          <AuthDivider labelClassName="bg-background" />
          <Button asChild size="lg" variant="outline" className="w-full">
            <Link href={withNext("/auth/login", `/join/${inviteCode}`)}>
              <Mail />
              이메일로 로그인
            </Link>
          </Button>
          <p className="text-center text-sm text-muted-foreground">
            계정이 없나요?{" "}
            <Link
              href={withNext("/auth/sign-up", `/join/${inviteCode}`)}
              className="font-medium text-foreground underline underline-offset-4"
            >
              회원가입
            </Link>
          </p>
        </div>
      ) : role === "guest" ? (
        <JoinEventButton inviteCode={inviteCode} />
      ) : (
        <div className="space-y-3">
          <p className="flex items-center justify-center gap-2 text-sm font-medium text-primary">
            <CheckCircle2 className="size-5" aria-hidden />
            {role === "host"
              ? "내가 주최하는 이벤트예요"
              : "이미 참여한 이벤트입니다"}
          </p>
          <Button asChild size="lg" variant="secondary" className="w-full">
            <Link href={`/events/${event.id}`}>이벤트 보러 가기</Link>
          </Button>
        </div>
      )}
    </article>
  );
}
