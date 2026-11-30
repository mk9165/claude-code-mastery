"use client";

import { useEffect } from "react";

import "./globals.css";

// 루트 레이아웃 자체가 실패했을 때 표시되므로 다른 컴포넌트에 의존하지 않습니다.
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="ko">
      <body>
        <title>오류</title>
        <main role="alert" className="mx-auto max-w-5xl px-4 py-24">
          <h1 className="text-3xl font-semibold">문제가 발생했습니다</h1>
          <button type="button" onClick={reset} className="mt-6 underline">
            다시 시도
          </button>
        </main>
      </body>
    </html>
  );
}
