import { daysFromNow, pseudoRandom } from "@/lib/mock/helpers";
import type { User } from "@/types/domain";

/** Phase 2의 현재 로그인 사용자 (관리자 화면 확인을 위해 admin 역할) */
export const MOCK_VIEWER_ID = "u1";

const NAMED_USERS: Pick<User, "id" | "name" | "email" | "role">[] = [
  { id: "u1", name: "김민지", email: "minji@example.com", role: "admin" },
  { id: "u2", name: "이준호", email: "junho@example.com", role: "user" },
  { id: "u3", name: "박서연", email: "seoyeon@example.com", role: "user" },
  { id: "u4", name: "최도윤", email: "doyun@example.com", role: "user" },
  { id: "u5", name: "정하은", email: "haeun@example.com", role: "user" },
  { id: "u6", name: "강지훈", email: "jihoon@example.com", role: "user" },
  { id: "u7", name: "윤수아", email: "sua@example.com", role: "user" },
  { id: "u8", name: "임태민", email: "taemin@example.com", role: "admin" },
  { id: "u9", name: "한예린", email: "yerin@example.com", role: "user" },
  { id: "u10", name: "오현우", email: "hyunwoo@example.com", role: "user" },
  { id: "u11", name: "서지아", email: "jia@example.com", role: "user" },
  { id: "u12", name: "신동현", email: "donghyun@example.com", role: "user" },
];

const FAMILY_NAMES = [
  "김",
  "이",
  "박",
  "최",
  "정",
  "강",
  "조",
  "윤",
  "장",
  "임",
];
const GIVEN_NAMES = [
  "민준",
  "서윤",
  "도현",
  "지우",
  "하준",
  "수빈",
  "예준",
  "채원",
  "시우",
  "지민",
];

/** 더미 사용자 30명 (이름 지정 12명 + 생성 18명) */
export function createMockUsers(now: Date): User[] {
  const generated = Array.from({ length: 18 }, (_, i) => {
    const n = i + 13;
    return {
      id: `u${n}`,
      name: `${FAMILY_NAMES[pseudoRandom(n, 10)]}${GIVEN_NAMES[pseudoRandom(n * 3, 10)]}`,
      email: `user${n}@example.com`,
      role: "user" as const,
    };
  });

  return [...NAMED_USERS, ...generated].map((user, index) => {
    // 가입일은 최근 90일 안에 고르게 분포 (u1이 가장 오래됨)
    const createdAt = daysFromNow(now, -90 + index * 3, 10);
    return { ...user, avatarUrl: null, createdAt, updatedAt: createdAt };
  });
}
