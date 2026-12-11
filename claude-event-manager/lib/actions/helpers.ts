import { z } from "zod";

import type { ActionResult } from "@/types/api";

/** 스키마 검증 실패를 필드별 오류가 담긴 ActionResult로 바꾼다 */
export function invalidInput(error: z.ZodError): ActionResult<never> {
  return {
    ok: false,
    error: "입력값을 확인해 주세요",
    fieldErrors: z.flattenError(error).fieldErrors as Record<string, string[]>,
  };
}
