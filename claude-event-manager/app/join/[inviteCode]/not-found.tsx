import { LinkIcon } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";

// 존재하지 않는 초대 코드로 들어왔을 때
export default function InviteNotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-4 px-4 text-center">
      <LinkIcon className="size-10 text-muted-foreground" aria-hidden />
      <div className="space-y-1">
        <h1 className="text-xl font-bold">유효하지 않은 초대 링크예요</h1>
        <p className="text-sm text-muted-foreground">
          링크가 바뀌었거나 이벤트가 삭제되었을 수 있어요. 주최자에게 새 링크를
          요청해 주세요.
        </p>
      </div>
      <Button asChild variant="outline">
        <Link href="/">홈으로</Link>
      </Button>
    </main>
  );
}
