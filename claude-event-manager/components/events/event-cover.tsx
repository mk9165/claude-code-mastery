import { CalendarHeart } from "lucide-react";

import { cn } from "@/lib/utils";

// 커버 이미지가 없을 때 이벤트마다 다른 배경을 쓰기 위한 그라데이션 목록
const FALLBACK_GRADIENTS = [
  "from-emerald-400 to-teal-600",
  "from-amber-300 to-orange-500",
  "from-sky-400 to-indigo-500",
  "from-rose-400 to-pink-600",
  "from-violet-400 to-purple-600",
];

function pickGradient(seed: string): string {
  const sum = [...seed].reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return FALLBACK_GRADIENTS[sum % FALLBACK_GRADIENTS.length];
}

type EventCoverProps = {
  /** 커버 이미지 URL (없으면 그라데이션) */
  src: string | null;
  /** 그라데이션 선택 기준 (이벤트 ID) */
  seed: string;
  className?: string;
};

// 16:9 이벤트 커버 (F009). 실제 업로드 이미지는 Phase 3에서 Supabase Storage URL로 표시된다.
export function EventCover({ src, seed, className }: EventCoverProps) {
  return (
    <div
      className={cn(
        "relative aspect-video w-full overflow-hidden rounded-2xl",
        className,
      )}
    >
      {src ? (
        // 업로드 미리보기(blob URL)도 표시해야 하므로 next/image 대신 img를 쓴다
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="size-full object-cover" />
      ) : (
        <div
          className={cn(
            "flex size-full items-center justify-center bg-gradient-to-br",
            pickGradient(seed),
          )}
        >
          <CalendarHeart className="size-10 text-white/80" aria-hidden />
        </div>
      )}
    </div>
  );
}
