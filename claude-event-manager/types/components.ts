/**
 * 공통 컴포넌트 Props 타입.
 * Phase 2에서 컴포넌트를 구현하며 필요한 props를 추가한다.
 */
import type { LucideIcon } from "lucide-react";

import type {
  GatherEvent,
  MyEventListItem,
  ParticipantWithUser,
} from "@/types/domain";

/** 내비게이션 항목 (하단 내비·관리자 사이드바 공용) */
export type NavItem = {
  /** 이동할 경로 */
  href: string;
  /** 표시 이름 */
  label: string;
  /** lucide 아이콘 컴포넌트 */
  icon: LucideIcon;
};

/** 이벤트 카드 (내 이벤트 목록) */
export type EventCardProps = {
  /** 표시할 이벤트 */
  event: MyEventListItem;
  /** 카드 클릭 시 이동할 경로 */
  href: string;
};

/** 참여자 목록 (이벤트 상세) */
export type ParticipantListProps = {
  /** 참여자 목록 */
  participants: ParticipantWithUser[];
  /** 주최자 관리 기능 표시 여부 */
  canManage: boolean;
};

/** 이벤트 생성·수정 폼에서 입력받는 값 (커버 이미지는 파일 입력으로 따로 다룬다) */
export type EventFormValues = Pick<
  GatherEvent,
  "title" | "location" | "eventDate"
> & {
  /** 설명 (빈 문자열 허용) */
  description: string;
};

/** 이벤트 생성·수정 폼 */
export type EventFormProps = {
  /** 생성 또는 수정 모드 */
  mode: "create" | "edit";
  /** 수정 대상 이벤트 ID (edit 모드 필수) */
  eventId?: string;
  /** 수정 모드의 초기값 (eventDate는 datetime-local 형식) */
  defaultValues?: EventFormValues;
  /** 수정 모드의 기존 커버 이미지 */
  defaultCoverUrl?: string | null;
};

/** 관리자 대시보드 지표 카드 */
export type MetricCardProps = {
  /** 지표 이름 */
  label: string;
  /** 지표 값 */
  value: number;
  /** 지표 아이콘 */
  icon: LucideIcon;
};

/** 빈 상태 안내 */
export type EmptyStateProps = {
  /** 안내 제목 */
  title: string;
  /** 보조 설명 */
  description?: string;
  /** 안내 아래에 둘 동작 (예: 새 이벤트 버튼) */
  action?: React.ReactNode;
};
