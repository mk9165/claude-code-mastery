import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { buildQueryString } from "@/lib/search-params";
import { cn } from "@/lib/utils";

type PaginationProps = {
  /** 목록 경로 (예: /admin/events) */
  basePath: string;
  /** 현재 쿼리 값 (page 제외) */
  values: Record<string, string | undefined>;
  page: number;
  totalPages: number;
};

// 관리자 테이블 페이지 이동 (하단 중앙, 이전/다음 + 페이지 번호)
export function Pagination({
  basePath,
  values,
  page,
  totalPages,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const href = (target: number) =>
    `${basePath}${buildQueryString(values, { page: target > 1 ? String(target) : undefined })}`;

  return (
    <nav aria-label="페이지" className="flex items-center justify-center gap-1">
      <PageButton
        href={href(page - 1)}
        disabled={page <= 1}
        label="이전 페이지"
      >
        <ChevronLeft />
      </PageButton>
      {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
        <Button
          key={n}
          asChild
          size="icon"
          variant={n === page ? "default" : "ghost"}
        >
          <Link
            href={href(n)}
            aria-current={n === page ? "page" : undefined}
            className={cn(n !== page && "text-muted-foreground")}
          >
            {n}
          </Link>
        </Button>
      ))}
      <PageButton
        href={href(page + 1)}
        disabled={page >= totalPages}
        label="다음 페이지"
      >
        <ChevronRight />
      </PageButton>
    </nav>
  );
}

function PageButton({
  href,
  disabled,
  label,
  children,
}: {
  href: string;
  disabled: boolean;
  label: string;
  children: React.ReactNode;
}) {
  if (disabled) {
    return (
      <Button size="icon" variant="ghost" disabled aria-label={label}>
        {children}
      </Button>
    );
  }
  return (
    <Button asChild size="icon" variant="ghost">
      <Link href={href} aria-label={label}>
        {children}
      </Link>
    </Button>
  );
}
