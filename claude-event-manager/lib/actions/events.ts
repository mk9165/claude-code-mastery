"use server";

// 이벤트 변경 Server Action (F001, F006, F009). 권한은 RLS가 최종으로 막고, 여기서는 친절한 오류를 먼저 돌려준다.
// 초대 코드와 주최자 참여 행은 DB 기본값·트리거가 만든다.
import { revalidatePath } from "next/cache";

import { invalidInput } from "@/lib/actions/helpers";
import { getViewerRole } from "@/lib/data/events";
import { getViewer } from "@/lib/data/viewer";
import { fromDateTimeLocal } from "@/lib/format";
import { eventSaveSchema, type EventSaveInput } from "@/lib/schemas/event";
import {
  EVENT_COVER_BUCKET,
  getCoverPathFromUrl,
  isOwnCoverUrl,
} from "@/lib/storage/event-cover";
import { createClient } from "@/lib/supabase/server";
import type { TablesInsert } from "@/lib/supabase/database.types";
import type { ActionResult } from "@/types/api";

type EventColumns = Pick<
  TablesInsert<"events">,
  "title" | "description" | "location" | "event_date" | "cover_image_url"
>;

function toEventColumns(input: EventSaveInput): EventColumns {
  return {
    title: input.title,
    description: input.description || null,
    location: input.location,
    event_date: fromDateTimeLocal(input.eventDate),
    cover_image_url: input.coverImageUrl,
  };
}

/** 커버 URL은 본인이 올린 이미지만 허용한다 */
function checkCoverOwner(
  coverImageUrl: string | null,
  userId: string,
): ActionResult<never> | null {
  if (coverImageUrl && !isOwnCoverUrl(coverImageUrl, userId)) {
    return { ok: false, error: "커버 이미지를 다시 올려 주세요" };
  }
  return null;
}

/** 더 이상 쓰지 않는 커버 이미지를 지운다 (실패해도 이벤트 저장에는 영향 없음) */
async function removeCover(url: string | null): Promise<void> {
  const path = url ? getCoverPathFromUrl(url) : null;
  if (!path) return;
  const supabase = await createClient();
  await supabase.storage.from(EVENT_COVER_BUCKET).remove([path]);
}

/** 이벤트 생성 (F001) */
export async function createEvent(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  const viewer = await getViewer();
  if (!viewer) return { ok: false, error: "로그인이 필요해요" };

  const parsed = eventSaveSchema.safeParse(input);
  if (!parsed.success) return invalidInput(parsed.error);
  const coverError = checkCoverOwner(parsed.data.coverImageUrl, viewer.id);
  if (coverError) return coverError;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("events")
    .insert({ ...toEventColumns(parsed.data), created_by: viewer.id })
    .select("id")
    .single();
  if (error) return { ok: false, error: "이벤트를 만들지 못했어요" };

  revalidatePath("/events");
  return { ok: true, data: { id: data.id } };
}

/** 이벤트 수정 (F006, 주최자만) */
export async function updateEvent(
  eventId: string,
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  const viewer = await getViewer();
  if (!viewer || (await getViewerRole(eventId)) !== "host") {
    return { ok: false, error: "주최자만 이벤트를 수정할 수 있어요" };
  }

  const parsed = eventSaveSchema.safeParse(input);
  if (!parsed.success) return invalidInput(parsed.error);

  const supabase = await createClient();
  const { data: current } = await supabase
    .from("events")
    .select("cover_image_url")
    .eq("id", eventId)
    .single();
  const previousCover = current?.cover_image_url ?? null;

  // 기존 커버를 그대로 두는 경우는 허용, 새 커버는 본인이 올린 것만
  if (parsed.data.coverImageUrl !== previousCover) {
    const coverError = checkCoverOwner(parsed.data.coverImageUrl, viewer.id);
    if (coverError) return coverError;
  }

  const { error } = await supabase
    .from("events")
    .update(toEventColumns(parsed.data))
    .eq("id", eventId);
  if (error) return { ok: false, error: "이벤트를 수정하지 못했어요" };

  if (previousCover !== parsed.data.coverImageUrl) {
    await removeCover(previousCover);
  }

  revalidatePath("/events");
  revalidatePath(`/events/${eventId}`);
  return { ok: true, data: { id: eventId } };
}

/** 이벤트 삭제 (F006, 주최자만). 참여자 행은 cascade로 함께 삭제된다 */
export async function deleteEvent(eventId: string): Promise<ActionResult> {
  if ((await getViewerRole(eventId)) !== "host") {
    return { ok: false, error: "주최자만 이벤트를 삭제할 수 있어요" };
  }

  const supabase = await createClient();
  const { data: current } = await supabase
    .from("events")
    .select("cover_image_url")
    .eq("id", eventId)
    .single();

  const { error, count } = await supabase
    .from("events")
    .delete({ count: "exact" })
    .eq("id", eventId);
  if (error || count === 0) {
    return { ok: false, error: "이벤트를 삭제하지 못했어요" };
  }

  await removeCover(current?.cover_image_url ?? null);
  revalidatePath("/events");
  return { ok: true, data: undefined };
}
