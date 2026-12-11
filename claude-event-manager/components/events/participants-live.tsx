"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { createClient } from "@/lib/supabase/client";

/** 연달아 들어오는 변경을 한 번의 새로고침으로 묶는 간격 */
const REFRESH_DELAY_MS = 300;

// 참여자 실시간 갱신 (F005, ROADMAP Task 010).
// event_participants 변경을 구독하고, 변경이 오면 서버 컴포넌트를 다시 그려 참여자 목록·수를 갱신한다.
// Realtime도 RLS를 따르므로 같은 이벤트 멤버만 변경을 받는다. 화면에는 아무것도 그리지 않는다.
export function ParticipantsLive({ eventId }: { eventId: string }) {
  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();
    let timer: ReturnType<typeof setTimeout> | undefined;

    const channel = supabase
      .channel(`event-participants-${eventId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "event_participants",
          filter: `event_id=eq.${eventId}`,
        },
        () => {
          clearTimeout(timer);
          timer = setTimeout(() => router.refresh(), REFRESH_DELAY_MS);
        },
      )
      .subscribe();

    return () => {
      clearTimeout(timer);
      void supabase.removeChannel(channel);
    };
  }, [eventId, router]);

  return null;
}
