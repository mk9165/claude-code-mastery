"use client";

import { Copy, MessageCircle, Share2 } from "lucide-react";
import { useSyncExternalStore } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

const subscribe = () => () => {};

// 서버 렌더에서는 origin을 알 수 없으므로 빈 문자열, 클라이언트에서 실제 origin
function useOrigin() {
  return useSyncExternalStore(
    subscribe,
    () => window.location.origin,
    () => "",
  );
}

// Web Share API 지원 여부 (모바일 브라우저 대부분 지원)
function useCanShare() {
  return useSyncExternalStore(
    subscribe,
    () => typeof navigator.share === "function",
    () => false,
  );
}

type InviteShareProps = {
  inviteCode: string;
  eventTitle: string;
};

// 초대 링크 공유 (F002, F003, 주최자 전용): 링크 복사, 기기 공유, 카카오톡(Phase 3)
export function InviteShare({ inviteCode, eventTitle }: InviteShareProps) {
  const origin = useOrigin();
  const canShare = useCanShare();
  const path = `/join/${inviteCode}`;
  const inviteUrl = `${origin}${path}`;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${path}`);
      toast.success("초대 링크를 복사했어요");
    } catch {
      toast.error("복사하지 못했어요. 링크를 길게 눌러 복사해 주세요");
    }
  }

  async function handleShare() {
    try {
      await navigator.share({
        title: eventTitle,
        text: `${eventTitle}에 초대합니다!`,
        url: `${window.location.origin}${path}`,
      });
    } catch {
      // 사용자가 공유 창을 닫은 경우는 무시한다
    }
  }

  return (
    <section
      aria-labelledby="invite-share"
      className="space-y-3 rounded-2xl bg-primary/10 p-4"
    >
      <h2 id="invite-share" className="font-semibold">
        초대 링크
      </h2>
      <p className="rounded-xl bg-background px-3 py-2 font-mono text-sm break-all">
        {inviteUrl || path}
      </p>
      <div className="grid grid-cols-3 gap-2">
        <Button size="lg" onClick={handleCopy} className="px-2">
          <Copy />
          복사
        </Button>
        <Button
          size="lg"
          variant="outline"
          onClick={handleShare}
          disabled={!canShare}
          className="px-2"
        >
          <Share2 />
          공유
        </Button>
        {/* 카카오톡 공유는 Phase 3(ROADMAP Task 009)에서 Kakao SDK로 연결한다 */}
        <Button
          size="lg"
          variant="outline"
          disabled
          className="px-2"
          title="준비 중이에요"
        >
          <MessageCircle />
          카카오톡
        </Button>
      </div>
    </section>
  );
}
