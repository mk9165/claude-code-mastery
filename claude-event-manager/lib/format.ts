// 날짜·숫자 표시 포맷 (한국 시간 기준). 서버 컴포넌트에서 호출해 하이드레이션 불일치를 피한다.

const TIME_ZONE = "Asia/Seoul";

const eventDateFormatter = new Intl.DateTimeFormat("ko-KR", {
  timeZone: TIME_ZONE,
  month: "long",
  day: "numeric",
  weekday: "short",
  hour: "numeric",
  minute: "2-digit",
});

const dateFormatter = new Intl.DateTimeFormat("ko-KR", {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "long",
  day: "numeric",
});

const shortDateFormatter = new Intl.DateTimeFormat("ko-KR", {
  timeZone: TIME_ZONE,
  month: "numeric",
  day: "numeric",
});

/** 이벤트 일시 표시 (예: 12월 20일 (토) 오후 7:00) */
export function formatEventDate(iso: string): string {
  return eventDateFormatter.format(new Date(iso));
}

/** 날짜 표시 (예: 2026년 12월 11일) */
export function formatDate(iso: string): string {
  return dateFormatter.format(new Date(iso));
}

/** 그래프 축용 짧은 날짜 (예: 12. 11.) — YYYY-MM-DD 입력 */
export function formatShortDate(ymd: string): string {
  return shortDateFormatter.format(new Date(`${ymd}T00:00:00+09:00`));
}

/** ISO 문자열 → datetime-local 입력값 (YYYY-MM-DDTHH:mm, 한국 시간) */
export function toDateTimeLocal(iso: string): string {
  return new Date(iso)
    .toLocaleString("sv-SE", { timeZone: TIME_ZONE })
    .replace(" ", "T")
    .slice(0, 16);
}

/** 한국 시간 기준 YYYY-MM-DD */
export function toDateKey(date: Date): string {
  return date.toLocaleDateString("sv-SE", { timeZone: TIME_ZONE });
}

/** datetime-local 입력값(YYYY-MM-DDTHH:mm, 한국 시간) → ISO 문자열 */
export function fromDateTimeLocal(value: string): string {
  return new Date(`${value}:00+09:00`).toISOString();
}
