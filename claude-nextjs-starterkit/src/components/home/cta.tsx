export function Cta() {
  return (
    <section className="border-t bg-muted/50">
      <div className="mx-auto max-w-5xl px-4 py-16">
        <h2 className="text-2xl font-semibold">사이트 정보부터 바꿔보세요</h2>
        <p className="mt-3 break-keep text-muted-foreground">
          <code className="font-mono text-sm text-foreground">
            src/config/site.ts
          </code>
          를 수정하면 헤더, 푸터, 메타데이터와 사이트맵에 함께 반영됩니다.
        </p>
      </div>
    </section>
  );
}
