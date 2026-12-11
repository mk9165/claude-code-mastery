// 이벤트 조회 함수 (Supabase). 권한은 RLS가 거르므로 여기서는 조회·변환만 한다.
import {
  toParticipantRole,
  toEventSummary,
  toGatherEvent,
  toParticipantWithUser,
  toUserSummary,
} from "@/lib/data/mappers";
import { applyDateRange, getStatusDateRange } from "@/lib/data/status-filter";
import { getViewer } from "@/lib/data/viewer";
import { getEventStatus } from "@/lib/event-status";
import { createClient } from "@/lib/supabase/server";
import type {
  EventDetail,
  EventInvitePreview,
  GatherEvent,
  MyEventListItem,
  ParticipantRole,
} from "@/types/domain";
import type {
  EventListFilter,
  EventListTab,
  EventRoleView,
} from "@/types/state";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** 잘못된 형식의 id로 DB 오류가 나지 않도록 먼저 거른다 */
function isUuid(value: string): boolean {
  return UUID_PATTERN.test(value);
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

  const myRole: ParticipantRole = tab === "hosting" ? "host" : "participant";
  const supabase = await createClient();
  const { data: memberships, error: membershipError } = await supabase
    .from("event_participants")
    .select("event_id")
    .eq("user_id", viewer.id)
    .eq("role", myRole);
  if (membershipError) {
    throw new Error(
      `내 이벤트를 불러오지 못했어요: ${membershipError.message}`,
    );
  }
  if (memberships.length === 0) return [];

  // 쿠키를 읽은 뒤라 현재 시각 사용이 안전하다 (cacheComponents)
  const now = new Date();
  let query = supabase
    .from("event_summaries")
    .select("*")
    .in(
      "id",
      memberships.map((m) => m.event_id),
    );
  if (status !== "all") {
    query = applyDateRange(
      query,
      "event_date",
      getStatusDateRange(status, now),
    );
  }
  const { data, error } = await query;
  if (error) throw new Error(`내 이벤트를 불러오지 못했어요: ${error.message}`);

  return data
    .map((row) => ({ ...toEventSummary(row, now), myRole }))
    .sort(compareForList);
}

/** 이벤트 상세 (참여자 목록 포함). 없거나 볼 권한이 없으면 null */
export async function getEventDetail(
  eventId: string,
): Promise<EventDetail | null> {
  if (!isUuid(eventId)) return null;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("events")
    .select(
      "*, participants:event_participants(*, user:profiles(id, display_name, avatar_url))",
    )
    .eq("id", eventId)
    .maybeSingle();
  if (error) throw new Error(`이벤트를 불러오지 못했어요: ${error.message}`);
  if (!data) return null;

  const { participants: participantRows, ...eventRow } = data;
  const participants = participantRows
    .map(toParticipantWithUser)
    // 주최자를 맨 앞에, 나머지는 참여 순
    .sort((a, b) =>
      a.role === b.role
        ? a.joinedAt.localeCompare(b.joinedAt)
        : a.role === "host"
          ? -1
          : 1,
    );
  const host =
    participants.find((p) => p.userId === eventRow.created_by)?.user ??
    toUserSummary(eventRow.created_by, null, null);

  return {
    ...toGatherEvent(eventRow, new Date()),
    host,
    participants,
    participantCount: participants.length,
  };
}

/** 현재 사용자의 이벤트 내 권한 (주최자/참여자/그 외) */
export async function getViewerRole(eventId: string): Promise<EventRoleView> {
  const viewer = await getViewer();
  if (!viewer || !isUuid(eventId)) return "guest";

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("event_participants")
    .select("role")
    .eq("event_id", eventId)
    .eq("user_id", viewer.id)
    .maybeSingle();
  if (error) throw new Error(`참여 정보를 불러오지 못했어요: ${error.message}`);
  return data ? toParticipantRole(data.role) : "guest";
}

/** 초대 코드로 이벤트 미리보기 조회 (F004, 비로그인 가능). 없는 코드면 null */
export async function getEventByInviteCode(
  inviteCode: string,
): Promise<EventInvitePreview | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_event_invite_preview", {
    code: inviteCode,
  });
  if (error) throw new Error(`초대 정보를 불러오지 못했어요: ${error.message}`);
  const row = data[0];
  if (!row) return null;

  return {
    id: row.id,
    title: row.title,
    eventDate: row.event_date,
    location: row.location,
    coverImageUrl: row.cover_image_url,
    status: getEventStatus(row.event_date, new Date()),
    host: toUserSummary(row.host_id, row.host_name, row.host_avatar_url),
    participantCount: row.participant_count,
  };
}
