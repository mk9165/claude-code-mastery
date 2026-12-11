import { z } from "zod";

/** 프로필 수정 입력 스키마 (F011) */
export const profileFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "이름을 입력해 주세요")
    .max(50, "이름은 50자 이하로 입력해 주세요"),
});

export type ProfileFormInput = z.infer<typeof profileFormSchema>;
