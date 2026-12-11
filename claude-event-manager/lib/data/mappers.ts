// DB 행(snake_case) → 도메인 타입(camelCase) 변환. lib/data·lib/actions에서만 사용한다.
import { getEventStatus } from "@/lib/event-status";
import type { Tables } from "@/lib/supabase/database.types";
import type {
  EventWithHost,
  GatherEvent,
  ParticipantRole,
  ParticipantWithUser,
  User,
  UserRole,
  UserSummary,
} from "@/types/domain";

export type ProfileRow = Tables<"profiles">;
export type EventRow = Tables<"events">;
export type EventSummaryRow = Tables<"event_summaries">;
export type ProfileSummaryRow = Tables<"profile_summaries">;
export type ParticipantRow = Tables<"event_participants">;

/** 참여자 행 + 임베드한 프로필 요약 (select("*, user:profiles(id, display_name, avatar_url)")) */
export type ParticipantWithProfileRow = ParticipantRow & {
  user: Pick<ProfileRow, "id" | "display_name" | "avatar_url"> | null;
};

const UNKNOWN_NAME = "알 수 없음";

/** 표시 이름: 이름이 없으면 이메일 앞부분, 그것도 없으면 '알 수 없음' */
export function toDisplayName(
  displayName: string | null | undefined,
  email?: string | null,
): string {
  const name = displayName?.trim();
  if (name) return name;
  const emailName = email?.split("@")[0];
  return emailName || UNKNOWN_NAME;
}

export function toUserRole(role: string | null | undefined): UserRole {
  return role === "admin" ? "admin" : "user";
}

export function toParticipantRole(role: string): ParticipantRole {
  return role === "host" ? "host" : "participant";
}

export function toUser(row: ProfileRow): User {
  return {
    id: row.id,
    email: row.email ?? "",
    name: toDisplayName(row.display_name, row.email),
    avatarUrl: row.avatar_url,
    role: toUserRole(row.role),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function toUserSummary(
  id: string,
  displayName: string | null | undefined,
  avatarUrl: string | null | undefined,
): UserSummary {
  return {
    id,
    name: toDisplayName(displayName),
    avatarUrl: avatarUrl ?? null,
  };
}

/** 상태는 저장하지 않고 이벤트 날짜로 계산한다 (F008) */
export function toGatherEvent(row: EventRow, now: Date): GatherEvent {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    location: row.location,
    eventDate: row.event_date,
    coverImageUrl: row.cover_image_url,
    inviteCode: row.invite_code,
    status: getEventStatus(row.event_date, now),
    createdBy: row.created_by,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/**
 * event_summaries 뷰 행 → 이벤트 + 주최자 + 참여 인원.
 * 뷰 컬럼은 타입상 nullable이지만 events 컬럼에서 오므로 실제로는 항상 값이 있다.
 */
export function toEventSummary(
  row: EventSummaryRow,
  now: Date,
): EventWithHost & { participantCount: number } {
  const event = toGatherEvent(
    {
      id: row.id ?? "",
      title: row.title ?? "",
      description: row.description,
      location: row.location ?? "",
      event_date: row.event_date ?? "",
      cover_image_url: row.cover_image_url,
      invite_code: row.invite_code ?? "",
      created_by: row.created_by ?? "",
      created_at: row.created_at ?? "",
      updated_at: row.updated_at ?? "",
    },
    now,
  );
  return {
    ...event,
    host: toUserSummary(event.createdBy, row.host_name, row.host_avatar_url),
    participantCount: row.participant_count ?? 0,
  };
}

export function toParticipantWithUser(
  row: ParticipantWithProfileRow,
): ParticipantWithUser {
  return {
    id: row.id,
    eventId: row.event_id,
    userId: row.user_id,
    role: toParticipantRole(row.role),
    joinedAt: row.joined_at,
    user: toUserSummary(
      row.user_id,
      row.user?.display_name,
      row.user?.avatar_url,
    ),
  };
}
