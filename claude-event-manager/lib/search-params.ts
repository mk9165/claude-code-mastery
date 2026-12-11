/** 현재 쿼리 값에 patch를 덮어써 "?a=1&b=2" 형태로 만든다. 빈 값·"all"은 제외한다. */
export function buildQueryString(
  current: Record<string, string | undefined>,
  patch: Record<string, string | undefined> = {},
): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries({ ...current, ...patch })) {
    if (value && value !== "all") params.set(key, value);
  }
  const query = params.toString();
  return query ? `?${query}` : "";
}

/** searchParams 값 하나를 문자열로 (배열이면 첫 값) */
export function firstParam(
  value: string | string[] | undefined,
): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/** 1 이상의 페이지 번호로 변환 */
export function parsePage(value: string | string[] | undefined): number {
  const page = Number(firstParam(value));
  return Number.isInteger(page) && page > 0 ? page : 1;
}
