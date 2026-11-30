import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-24">
      <h1 className="text-3xl font-semibold">페이지를 찾을 수 없습니다</h1>
      <p className="mt-3 text-muted-foreground">
        주소가 바뀌었거나 삭제된 페이지입니다.
      </p>
      <Button asChild className="mt-6">
        <Link href="/">홈으로</Link>
      </Button>
    </div>
  );
}
