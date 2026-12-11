import { getEventStatus } from "@/lib/event-status";
import { daysFromNow, pseudoRandom } from "@/lib/mock/helpers";
import type { EventParticipant, GatherEvent } from "@/types/domain";

type EventSeed = {
  id: string;
  title: string;
  description: string | null;
  location: string;
  /** now 기준 이벤트 날짜 오프셋(일) */
  dayOffset: number;
  hour: number;
  hostId: string;
  inviteCode: string;
  /** 주최자 외 참여자 ID */
  participantIds: string[];
};

// u1(현재 사용자) 기준: e1~e5 주최, e6~e9 참여, e10~e15 비참여(초대 링크 테스트용)
const EVENT_SEEDS: EventSeed[] = [
  {
    id: "e1",
    title: "서연이 서프라이즈 생일 파티",
    description: "케이크와 풍선은 준비해 둘게요. 선물은 각자 자유롭게!",
    location: "홍대 파티룸 루프",
    dayOffset: 5,
    hour: 19,
    hostId: "u1",
    inviteCode: "bday7k2m",
    participantIds: ["u2", "u3", "u4", "u5", "u6", "u7"],
  },
  {
    id: "e2",
    title: "프론트엔드 팀 워크샵",
    description: "하반기 회고와 내년 로드맵 논의. 노트북 지참해 주세요.",
    location: "판교 공유오피스 3층 세미나실",
    dayOffset: 12,
    hour: 10,
    hostId: "u1",
    inviteCode: "wksp9q4r",
    participantIds: ["u8", "u9", "u10"],
  },
  {
    id: "e3",
    title: "12월 독서 모임: 「작별하지 않는다」",
    description: "책 읽고 오기, 인상 깊은 문장 하나씩 가져오기.",
    location: "성수 북카페 오후",
    dayOffset: 0,
    hour: 20,
    hostId: "u1",
    inviteCode: "book3x8v",
    participantIds: ["u3", "u11"],
  },
  {
    id: "e4",
    title: "동기 송년회",
    description: null,
    location: "강남역 고깃집",
    dayOffset: -10,
    hour: 19,
    hostId: "u1",
    inviteCode: "year5n1z",
    participantIds: ["u2", "u4", "u6", "u9", "u12"],
  },
  {
    id: "e5",
    title: "보드게임 번개",
    description: "신작 위주로 가져갈게요.",
    location: "신촌 보드게임카페",
    dayOffset: -30,
    hour: 14,
    hostId: "u1",
    inviteCode: "game2w6t",
    participantIds: [],
  },
  {
    id: "e6",
    title: "한강 야간 러닝 크루",
    description: "5km 가볍게 뛰고 치맥!",
    location: "반포 한강공원 달빛광장",
    dayOffset: 3,
    hour: 20,
    hostId: "u2",
    inviteCode: "run4h7j",
    participantIds: ["u1", "u5", "u7", "u10"],
  },
  {
    id: "e7",
    title: "겨울 사진 출사",
    description: "단렌즈 추천. 눈 오면 더 좋아요.",
    location: "서울숲 정문",
    dayOffset: 20,
    hour: 9,
    hostId: "u3",
    inviteCode: "photo8b3",
    participantIds: ["u1", "u6"],
  },
  {
    id: "e8",
    title: "디자인 시스템 세미나",
    description: "Figma 변수와 토큰 운영 사례 공유",
    location: "역삼 위워크 2호점",
    dayOffset: -5,
    hour: 19,
    hostId: "u4",
    inviteCode: "dsys6c1k",
    participantIds: ["u1", "u2", "u3", "u8", "u9", "u11", "u12"],
  },
  {
    id: "e9",
    title: "원데이 파스타 클래스",
    description: "재료비 포함, 앞치마 제공",
    location: "망원동 쿠킹스튜디오",
    dayOffset: 0,
    hour: 15,
    hostId: "u5",
    inviteCode: "cook1p5s",
    participantIds: ["u1", "u7"],
  },
  {
    id: "e10",
    title: "주말 등산: 북한산 백운대",
    description: "초보 환영, 아이젠 필수",
    location: "북한산우이역 2번 출구",
    dayOffset: 8,
    hour: 8,
    hostId: "u6",
    inviteCode: "hike2m9d",
    participantIds: ["u2", "u9"],
  },
  {
    id: "e11",
    title: "스타트업 네트워킹 나이트",
    description: "명함 챙겨 오세요.",
    location: "을지로 라운지 바",
    dayOffset: 15,
    hour: 19,
    hostId: "u7",
    inviteCode: "netw5r3a",
    participantIds: ["u4", "u8", "u10", "u12"],
  },
  {
    id: "e12",
    title: "크리스마스 마켓 투어",
    description: null,
    location: "노들섬",
    dayOffset: 13,
    hour: 17,
    hostId: "u8",
    inviteCode: "xmas8t2e",
    participantIds: ["u3", "u5"],
  },
  {
    id: "e13",
    title: "영화 정모: 겨울 특선",
    description: "상영 후 근처에서 수다",
    location: "용산 CGV",
    dayOffset: -3,
    hour: 18,
    hostId: "u9",
    inviteCode: "film4y6u",
    participantIds: ["u6", "u11"],
  },
  {
    id: "e14",
    title: "재즈 바 나들이",
    description: "라이브 공연 2부까지",
    location: "이태원 올댓재즈",
    dayOffset: 0,
    hour: 21,
    hostId: "u10",
    inviteCode: "jazz7w1o",
    participantIds: ["u12"],
  },
  {
    id: "e15",
    title: "신년 해돋이 여행",
    description: "1박 2일, 숙소 예약 완료",
    location: "강릉 정동진",
    dayOffset: 25,
    hour: 5,
    hostId: "u11",
    inviteCode: "sun3e9i",
    participantIds: ["u2", "u4", "u5", "u6", "u7", "u9"],
  },
];

const GENERATED_TITLES = [
  "스터디 모임",
  "점심 번개",
  "풋살 경기",
  "와인 클래스",
  "캠핑",
  "전시회 관람",
  "볼링 모임",
  "코딩 모각코",
  "플리마켓",
  "요가 클래스",
];
const GENERATED_PLACES = [
  "강남역",
  "홍대입구",
  "잠실",
  "광화문",
  "성수동",
  "합정",
  "여의도",
  "건대입구",
];

/** 관리자 테이블 페이지네이션 확인용 생성 이벤트 30개 (u1과 무관) */
function createGeneratedSeeds(): EventSeed[] {
  return Array.from({ length: 30 }, (_, i) => {
    const n = i + 16;
    const hostNumber = 2 + pseudoRandom(n, 28);
    const participantCount = pseudoRandom(n * 7, 9);
    return {
      id: `e${n}`,
      title: `${GENERATED_PLACES[pseudoRandom(n * 5, 8)]} ${GENERATED_TITLES[pseudoRandom(n * 3, 10)]}`,
      description: null,
      location: `${GENERATED_PLACES[pseudoRandom(n * 5, 8)]} 일대`,
      dayOffset: pseudoRandom(n * 11, 120) - 80,
      hour: 10 + pseudoRandom(n, 10),
      hostId: `u${hostNumber}`,
      inviteCode: `gen${n}x${pseudoRandom(n, 1000)}`,
      participantIds: Array.from(
        { length: participantCount },
        (_, k) => `u${2 + ((hostNumber + k * 3) % 29)}`,
      ).filter(
        (id, idx, arr) => id !== `u${hostNumber}` && arr.indexOf(id) === idx,
      ),
    };
  });
}

/** 더미 이벤트와 참여자 목록 (event_participants에는 주최자도 host 역할로 포함) */
export function createMockEvents(now: Date): {
  events: GatherEvent[];
  participants: EventParticipant[];
} {
  const seeds = [...EVENT_SEEDS, ...createGeneratedSeeds()];
  const events: GatherEvent[] = [];
  const participants: EventParticipant[] = [];

  seeds.forEach((seed, index) => {
    const eventDate = daysFromNow(now, seed.dayOffset, seed.hour);
    // 생성일은 이벤트 날짜보다 2~14일 전, 단 오늘 이후가 되지 않게 한다
    const createdOffset = Math.min(
      seed.dayOffset - 2 - pseudoRandom(index, 12),
      0,
    );
    const createdAt = daysFromNow(now, createdOffset, 9);

    events.push({
      id: seed.id,
      title: seed.title,
      description: seed.description,
      location: seed.location,
      eventDate,
      coverImageUrl: null,
      inviteCode: seed.inviteCode,
      status: getEventStatus(eventDate, now),
      createdBy: seed.hostId,
      createdAt,
      updatedAt: createdAt,
    });

    participants.push({
      id: `${seed.id}-p0`,
      eventId: seed.id,
      userId: seed.hostId,
      role: "host",
      joinedAt: createdAt,
    });
    seed.participantIds.forEach((userId, k) => {
      participants.push({
        id: `${seed.id}-p${k + 1}`,
        eventId: seed.id,
        userId,
        role: "participant",
        joinedAt: daysFromNow(
          now,
          Math.min(createdOffset + 1 + k, 0),
          12 + (k % 8),
        ),
      });
    });
  });

  return { events, participants };
}
