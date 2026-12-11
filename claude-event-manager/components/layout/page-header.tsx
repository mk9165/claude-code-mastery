type PageHeaderProps = {
  /** 페이지 제목 (h1) */
  title: string;
  /** 제목 아래 보조 설명 */
  description?: string;
};

// 페이지 상단 제목 영역. Phase 1에서는 골격 페이지의 자리 표시로 쓴다.
export function PageHeader({ title, description }: PageHeaderProps) {
  return (
    <header className="space-y-1 py-4">
      <h1 className="text-2xl font-bold">{title}</h1>
      {description ? (
        <p className="text-sm text-muted-foreground">{description}</p>
      ) : null}
    </header>
  );
}
