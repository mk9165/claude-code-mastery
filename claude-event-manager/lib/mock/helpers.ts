// 더미 데이터 생성 보조 함수. 모두 결정적(같은 입력 → 같은 출력)이며 Math.random을 쓰지 않는다.

const DAY_MS = 24 * 60 * 60 * 1000;

/** now 기준 days일 뒤(음수면 이전)의 hour시(한국 시간) ISO 문자열 */
export function daysFromNow(now: Date, days: number, hour = 19): string {
  // 한국 시간(UTC+9) 기준 자정으로 맞춘 뒤 시각을 더한다
  const kstMidnight =
    Math.floor((now.getTime() + 9 * 60 * 60 * 1000) / DAY_MS) * DAY_MS -
    9 * 60 * 60 * 1000;
  return new Date(
    kstMidnight + days * DAY_MS + hour * 60 * 60 * 1000,
  ).toISOString();
}

/** 0 이상 max 미만의 결정적 의사 난수 */
export function pseudoRandom(seed: number, max: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return Math.floor((x - Math.floor(x)) * max);
}
