import { z } from "zod";

import type { EventFormValues } from "@/types/components";

/**
 * 이벤트 생성·수정 입력 스키마 (PRD 4. 이벤트 생성 페이지).
 * 클라이언트 폼과 Server Action이 같은 스키마로 검증한다.
 */
export const eventFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "이벤트 제목을 입력해 주세요")
    .max(50, "제목은 50자 이하로 입력해 주세요"),
  description: z.string().trim().max(500, "설명은 500자 이하로 입력해 주세요"),
  location: z
    .string()
    .trim()
    .min(1, "장소를 입력해 주세요")
    .max(100, "장소는 100자 이하로 입력해 주세요"),
  // datetime-local 입력값 (YYYY-MM-DDTHH:mm, 한국 시간)
  eventDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "날짜와 시간을 선택해 주세요"),
}) satisfies z.ZodType<EventFormValues>;

export type EventFormInput = z.infer<typeof eventFormSchema>;

/** Server Action 입력: 폼 값 + 업로드된 커버 이미지 URL (없으면 null) */
export const eventSaveSchema = eventFormSchema.extend({
  coverImageUrl: z.url().nullable(),
});

export type EventSaveInput = z.infer<typeof eventSaveSchema>;
