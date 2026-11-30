"use client";

import { useEffect } from "react";

import { Button } from "@/components/ui/button";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // 에러 추적 서비스를 사용한다면 여기서 전송하세요.
    console.error(error);
  }, [error]);

  return (
    <div role="alert" className="mx-auto max-w-5xl px-4 py-24">
      <h1 className="text-3xl font-semibold">문제가 발생했습니다</h1>
      <p className="mt-3 text-muted-foreground">잠시 후 다시 시도해 주세요.</p>
      <Button onClick={reset} className="mt-6">
        다시 시도
      </Button>
    </div>
  );
}
