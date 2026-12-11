/**
 * 도메인 타입 (PRD '데이터 모델' 기준).
 * ⚠️ DB 스키마 생성 전 임시 모델이다. Phase 3(ROADMAP Task 007)에서 Supabase 생성 타입
 * (`lib/supabase/database.types.ts`)과 매핑하며, 필드는 camelCase로 유지하고
 * snake_case 변환은 `lib/data/`에서 처리한다. 날짜·시간은 모두 ISO 8601 문자열이다.
 */

/** 사용자 역할 (users.role) */
export type UserRole = "user" | "admin";

/** 사용자 (users 테이블) */
export type User = {
  /** 고유 식별자 (UUID) */
  id: string;
  /** 이메일 주소 */
  email: string;
  /** 사용자 이름 */
  name: string;
  /** 프로필 사진 URL */
  avatarUrl: string | null;
  /** 사용자 역할 */
  role: UserRole;
  /** 가입일 */
  createdAt: string;
  /** 수정일 */
  updatedAt: string;
};

/** 화면에 표시하는 사용자 요약 정보 */
export type UserSummary = Pick<User, "id" | "name" | "avatarUrl">;

/** 이벤트 상태 (F008, 이벤트 날짜 기준 자동 분류) */
export type EventStatus = "upcoming" | "ongoing" | "ended";

/** 이벤트 (events 테이블). DOM 전역 `Event`와 구분하려고 GatherEvent로 이름 짓는다 */
export type GatherEvent = {
  /** 고유 식별자 (UUID) */
  id: string;
  /** 이벤트 제목 */
  title: string;
  /** 이벤트 설명 */
  description: string | null;
  /** 이벤트 장소 */
  location: string;
  /** 이벤트 날짜/시간 */
  eventDate: string;
  /** 커버 이미지 URL (F009) */
  coverImageUrl: string | null;
  /** 초대 코드, 고유값 (F002) */
  inviteCode: string;
  /** 이벤트 상태 */
  status: EventStatus;
  /** 주최자 사용자 ID (users.id) */
  createdBy: string;
  /** 생성일 */
  createdAt: string;
  /** 수정일 */
  updatedAt: string;
};

/** 이벤트 참여자 역할 (event_participants.role) */
export type ParticipantRole = "host" | "participant";

/** 이벤트 참여자 (event_participants 테이블, (eventId, userId) 고유) */
export type EventParticipant = {
  /** 고유 식별자 (UUID) */
  id: string;
  /** 이벤트 ID (events.id) */
  eventId: string;
  /** 사용자 ID (users.id) */
  userId: string;
  /** 참여자 역할 */
  role: ParticipantRole;
  /** 참여일 */
  joinedAt: string;
};

/** 주최자 정보를 포함한 이벤트 */
export type EventWithHost = GatherEvent & {
  /** 주최자 요약 정보 */
  host: UserSummary;
};

/** 사용자 정보를 포함한 참여자 (F005 참여자 목록) */
export type ParticipantWithUser = EventParticipant & {
  /** 참여자 요약 정보 */
  user: UserSummary;
};

/** 이벤트 상세 페이지 데이터 */
export type EventDetail = EventWithHost & {
  /** 참여자 목록 */
  participants: ParticipantWithUser[];
  /** 참여 인원 수 */
  participantCount: number;
};

/** 내 이벤트 목록 항목 (F007) */
export type MyEventListItem = EventWithHost & {
  /** 이 이벤트에서 내 역할 */
  myRole: ParticipantRole;
  /** 참여 인원 수 */
  participantCount: number;
};

/** 초대 페이지 미리보기 데이터 (F004, 비로그인 사용자에게도 보이는 최소 정보) */
export type EventInvitePreview = Pick<
  GatherEvent,
  "id" | "title" | "eventDate" | "location" | "coverImageUrl" | "status"
> & {
  /** 주최자 요약 정보 */
  host: UserSummary;
  /** 참여 인원 수 */
  participantCount: number;
};
