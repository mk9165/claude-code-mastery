// 이벤트 조회 함수. Phase 2는 더미 데이터, Phase 3에서 본문만 Supabase 쿼리로 교체한다.
import { connection } from "next/server";

import { getViewer } from "@/lib/data/viewer";
import { getEventRole } from "@/lib/event-role";
import { getMockStore, type MockStore } from "@/lib/mock";
import type {
  EventDetail,
  EventInvitePreview,
  GatherEvent,
  MyEventListItem,
  UserSummary,
} from "@/types/domain";
import type {
  EventListFilter,
  EventListTab,
  EventRoleView,
} from "@/types/state";

/** 요청 시점 더미 저장소 (connection()으로 요청 데이터임을 표시한 뒤 현재 시각을 읽는다) */
async function loadStore(): Promise<MockStore> {
  await connection();
  return getMockStore(new Date());
}

function toUserSummary(store: MockStore, userId: string): UserSummary {
  const user = store.users.find((u) => u.id === userId);
  return {
    id: userId,
    name: user?.name ?? "알 수 없음",
    avatarUrl: user?.avatarUrl ?? null,
  };
}

function countParticipants(store: MockStore, eventId: string): number {
  return store.participants.filter((p) => p.eventId === eventId).length;
}

/** 예정·진행 중은 가까운 순, 종료는 최근 순으로 뒤에 둔다 */
function compareForList(a: GatherEvent, b: GatherEvent): number {
  const aEnded = a.status === "ended";
  const bEnded = b.status === "ended";
  if (aEnded !== bEnded) return aEnded ? 1 : -1;
  const diff = a.eventDate.localeCompare(b.eventDate);
  return aEnded ? -diff : diff;
}

/** 내 이벤트 목록 (F007, F008). 비로그인이면 빈 배열 */
export async function getMyEvents({
  tab = "hosting",
  status = "all",
}: {
  tab?: EventListTab;
  status?: EventListFilter;
}): Promise<MyEventListItem[]> {
  const viewer = await getViewer();
  if (!viewer) return [];
  const store = await loadStore();

  const joinedIds = new Set(
    store.participants
      .filter((p) => p.userId === viewer.id && p.role === "participant")
      .map((p) => p.eventId),
  );

  return store.events
    .filter((event) =>
      tab === "hosting"
        ? event.createdBy === viewer.id
        : joinedIds.has(event.id),
    )
    .filter((event) => status === "all" || event.status === status)
    .sort(compareForList)
    .map((event) => ({
      ...event,
      host: toUserSummary(store, event.createdBy),
      myRole: tab === "hosting" ? "host" : "participant",
      participantCount: countParticipants(store, event.id),
    }));
}

/** 이벤트 상세 (참여자 목록 포함). 없으면 null */
export async function getEventDetail(
  eventId: string,
): Promise<EventDetail | null> {
  const store = await loadStore();
  const event = store.events.find((e) => e.id === eventId);
  if (!event) return null;

  const participants = store.participants
    .filter((p) => p.eventId === eventId)
    // 주최자를 맨 앞에, 나머지는 참여 순
    .sort((a, b) =>
      a.role === b.role
        ? a.joinedAt.localeCompare(b.joinedAt)
        : a.role === "host"
          ? -1
          : 1,
    )
    .map((p) => ({ ...p, user: toUserSummary(store, p.userId) }));

  return {
    ...event,
    host: toUserSummary(store, event.createdBy),
    participants,
    participantCount: participants.length,
  };
}

/** 현재 사용자의 이벤트 내 권한 (주최자/참여자/그 외) */
export async function getViewerRole(eventId: string): Promise<EventRoleView> {
  const viewer = await getViewer();
  const store = await loadStore();
  const event = store.events.find((e) => e.id === eventId);
  if (!event) return "guest";
  const participants = store.participants.filter((p) => p.eventId === eventId);
  return getEventRole(event, participants, viewer?.id ?? null);
}

/** 초대 코드로 이벤트 미리보기 조회 (F004). 없는 코드면 null */
export async function getEventByInviteCode(
  inviteCode: string,
): Promise<EventInvitePreview | null> {
  const store = await loadStore();
  const event = store.events.find((e) => e.inviteCode === inviteCode);
  if (!event) return null;
  return {
    id: event.id,
    title: event.title,
    eventDate: event.eventDate,
    location: event.location,
    coverImageUrl: event.coverImageUrl,
    status: event.status,
    host: toUserSummary(store, event.createdBy),
    participantCount: countParticipants(store, event.id),
  };
}
