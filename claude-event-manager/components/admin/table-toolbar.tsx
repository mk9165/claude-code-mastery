"use client";

import { Search } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { buildQueryString } from "@/lib/search-params";

type ToolbarSelect = {
  /** 쿼리 키 */
  name: string;
  /** 접근성 라벨 */
  label: string;
  options: { value: string; label: string }[];
};

type TableToolbarProps = {
  /** 서버에서 읽은 현재 쿼리 값 (page 제외) */
  values: Record<string, string | undefined>;
  searchPlaceholder: string;
  selects: ToolbarSelect[];
  /** 이벤트 날짜 범위(from, to) 입력 표시 */
  showDateRange?: boolean;
};

const SEARCH_DEBOUNCE_MS = 300;

// 관리자 테이블 검색·필터·정렬 도구 모음 (F013, F014).
// 값이 바뀌면 URL 쿼리로 반영하고 1페이지로 돌아간다. 서버가 쿼리를 읽어 다시 조회한다.
export function TableToolbar({
  values,
  searchPlaceholder,
  selects,
  showDateRange = false,
}: TableToolbarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [query, setQuery] = useState(values.q ?? "");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // 언마운트 시 대기 중인 검색 반영을 취소한다
  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  function update(patch: Record<string, string | undefined>) {
    router.replace(
      `${pathname}${buildQueryString(values, { ...patch, page: undefined })}`,
    );
  }

  // 검색어는 입력이 멈춘 뒤 300ms 후에 반영한다
  function handleQueryChange(next: string) {
    setQuery(next);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(
      () => update({ q: next.trim() || undefined }),
      SEARCH_DEBOUNCE_MS,
    );
  }

  return (
    <div className="flex flex-col gap-3 rounded-xl bg-card p-4 shadow-sm lg:flex-row lg:items-center">
      <div className="relative flex-1">
        <Search
          className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <Input
          type="search"
          value={query}
          onChange={(e) => handleQueryChange(e.target.value)}
          placeholder={searchPlaceholder}
          aria-label="검색"
          className="pl-9"
        />
      </div>
      <div className="flex flex-wrap gap-2">
        {selects.map((select) => (
          <Select
            key={select.name}
            value={values[select.name] ?? select.options[0].value}
            onValueChange={(value) => update({ [select.name]: value })}
          >
            <SelectTrigger className="w-36" aria-label={select.label}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {select.options.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ))}
        {showDateRange ? (
          <div className="flex items-center gap-1">
            <Input
              type="date"
              aria-label="시작일"
              className="w-40"
              value={values.from ?? ""}
              onChange={(e) => update({ from: e.target.value || undefined })}
            />
            <span className="text-muted-foreground">~</span>
            <Input
              type="date"
              aria-label="종료일"
              className="w-40"
              value={values.to ?? ""}
              onChange={(e) => update({ to: e.target.value || undefined })}
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}
