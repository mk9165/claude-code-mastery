/**
 * 화면 상태 타입 (현재 사용자, 목록 필터, 권한 분기).
 * 별도 전역 상태 라이브러리 없이 서버 컴포넌트 props와 URL searchParams로 전달한다.
 */
import type { EventStatus, User } from "@/types/domain";

/** 현재 로그인 사용자. 비로그인이면 null */
export type Viewer = Pick<User, "id" | "name" | "avatarUrl" | "role"> | null;

/** 내 이벤트 목록 상태 필터 (F008) */
export type EventListFilter = "all" | EventStatus;

/** 내 이벤트 목록 역할 탭 (F007, 내가 만든/참여한) */
export type EventListTab = "hosting" | "joined";

/** 이벤트 상세 화면에서 현재 사용자의 권한 관점 */
export type EventRoleView = "host" | "participant" | "guest";
