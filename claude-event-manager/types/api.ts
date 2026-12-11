/**
 * API·Server Action 응답 타입과 관리자 통계 타입.
 * ⚠️ DB 스키마 생성 전 임시 모델이다. Phase 3에서 실제 쿼리 결과에 맞춰 조정한다.
 */
import type {
  EventStatus,
  EventWithHost,
  User,
  UserRole,
} from "@/types/domain";

/** Server Action 결과. 성공 시 data, 실패 시 사용자에게 보여 줄 error 문구를 담는다 */
export type ActionResult<T = void> =
  | { ok: true; data: T }
  | {
      ok: false;
      /** 사용자에게 보여 줄 오류 문구 */
      error: string;
      /** 폼 필드별 검증 오류 (필드명 → 메시지 목록) */
      fieldErrors?: Record<string, string[]>;
    };

/** 페이지네이션 목록 응답 (관리자 테이블용) */
export type PaginatedResult<T> = {
  /** 현재 페이지 항목 */
  items: T[];
  /** 전체 항목 수 */
  total: number;
  /** 현재 페이지 번호 (1부터) */
  page: number;
  /** 페이지당 항목 수 */
  pageSize: number;
};

/** 관리자 대시보드 주요 지표 (F012) */
export type DashboardMetrics = {
  /** 오늘 생성된 이벤트 수 */
  eventsToday: number;
  /** 이번 주(최근 7일) 생성된 이벤트 수 */
  eventsThisWeek: number;
  /** 이번 달(최근 30일) 생성된 이벤트 수 */
  eventsThisMonth: number;
  /** 전체 이벤트 수 */
  eventsTotal: number;
  /** 오늘 가입한 사용자 수 */
  usersToday: number;
  /** 이번 주(최근 7일) 가입한 사용자 수 */
  usersThisWeek: number;
  /** 전체 사용자 수 */
  usersTotal: number;
};

/** 일별 집계 값 (통계 그래프의 한 점) */
export type DailyStat = {
  /** 날짜 (YYYY-MM-DD) */
  date: string;
  /** 해당 날짜의 건수 */
  count: number;
};

/** 통계 조회 기간 */
export type AnalyticsRange = "7d" | "30d" | "90d";

/** 관리자 통계 분석 데이터 (F015) */
export type AnalyticsData = {
  /** 조회 기간 */
  range: AnalyticsRange;
  /** 이벤트 생성 추이 */
  eventTrend: DailyStat[];
  /** 사용자 증가 추이 */
  userTrend: DailyStat[];
  /** 요약 지표 */
  summary: {
    /** 전체 이벤트 수 */
    eventsTotal: number;
    /** 전체 사용자 수 */
    usersTotal: number;
    /** 이벤트당 평균 참여자 수 (소수 첫째 자리) */
    avgParticipants: number;
  };
};

/** 관리자 이벤트 테이블 행 */
export type AdminEventRow = EventWithHost & {
  /** 참여 인원 수 */
  participantCount: number;
};

/** 관리자 사용자 테이블 행 */
export type AdminUserRow = User & {
  /** 주최한 이벤트 수 */
  hostedCount: number;
  /** 참여한 이벤트 수 (주최 제외) */
  joinedCount: number;
};

/** 관리자 이벤트 테이블 정렬 기준 */
export type AdminEventSort = "eventDate" | "participantCount";

/** 관리자 사용자 테이블 정렬 기준 */
export type AdminUserSort = "createdAt" | "eventCount";

/** 관리자 이벤트 테이블 검색·필터 조건 (F013) */
export type AdminEventFilter = {
  /** 제목·주최자 이름 검색어 */
  query?: string;
  /** 상태 필터 */
  status?: EventStatus | "all";
  /** 이벤트 날짜 범위 시작 (YYYY-MM-DD) */
  from?: string;
  /** 이벤트 날짜 범위 끝 (YYYY-MM-DD) */
  to?: string;
  /** 정렬 기준 (내림차순) */
  sort?: AdminEventSort;
  /** 페이지 번호 (1부터) */
  page?: number;
};

/** 관리자 사용자 테이블 검색·필터 조건 (F014) */
export type AdminUserFilter = {
  /** 이름·이메일 검색어 */
  query?: string;
  /** 역할 필터 */
  role?: UserRole | "all";
  /** 정렬 기준 (내림차순) */
  sort?: AdminUserSort;
  /** 페이지 번호 (1부터) */
  page?: number;
};
