"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ImagePlus, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import { EventCover } from "@/components/events/event-cover";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { createEvent, updateEvent } from "@/lib/actions/events";
import { eventFormSchema, type EventFormInput } from "@/lib/schemas/event";
import type { EventFormProps } from "@/types/components";

const MAX_COVER_BYTES = 5 * 1024 * 1024;

const EMPTY_VALUES: EventFormInput = {
  title: "",
  description: "",
  location: "",
  eventDate: "",
};

// 이벤트 생성·수정 폼 (F001, F006, F009). 커버 이미지는 미리보기만, 업로드는 Phase 3.
export function EventForm({
  mode,
  eventId,
  defaultValues,
  defaultCoverUrl = null,
}: EventFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [coverPreview, setCoverPreview] = useState<string | null>(
    defaultCoverUrl,
  );

  const form = useForm<EventFormInput>({
    resolver: zodResolver(eventFormSchema),
    defaultValues: defaultValues ?? EMPTY_VALUES,
  });

  // 미리보기용 blob URL은 바뀌거나 언마운트될 때 해제한다
  useEffect(() => {
    return () => {
      if (coverPreview?.startsWith("blob:")) URL.revokeObjectURL(coverPreview);
    };
  }, [coverPreview]);

  function handleCoverChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("이미지 파일만 올릴 수 있어요");
      return;
    }
    if (file.size > MAX_COVER_BYTES) {
      toast.error("이미지는 5MB 이하만 올릴 수 있어요");
      return;
    }
    setCoverPreview(URL.createObjectURL(file));
  }

  function onSubmit(values: EventFormInput) {
    startTransition(async () => {
      const result =
        mode === "edit" && eventId
          ? await updateEvent(eventId, values)
          : await createEvent(values);

      if (!result.ok) {
        Object.entries(result.fieldErrors ?? {}).forEach(([name, messages]) => {
          form.setError(name as keyof EventFormInput, {
            message: messages[0],
          });
        });
        toast.error(result.error);
        return;
      }

      toast.success(
        mode === "edit" ? "이벤트를 수정했어요" : "이벤트를 만들었어요",
      );
      router.push(`/events/${result.data.id}`);
    });
  }

  // 글자 수 표시용 (watch 대신 useWatch: React Compiler와 호환)
  const title = useWatch({ control: form.control, name: "title" });
  const description = useWatch({
    control: form.control,
    name: "description",
  });

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="space-y-6"
        noValidate
      >
        <div className="space-y-2">
          <p className="text-sm font-medium">커버 이미지</p>
          <div className="relative">
            <EventCover src={coverPreview} seed={eventId ?? "new"} />
            <div className="absolute right-3 bottom-3 flex gap-2">
              {coverPreview ? (
                <Button
                  type="button"
                  size="icon"
                  variant="secondary"
                  aria-label="커버 이미지 제거"
                  onClick={() => setCoverPreview(null)}
                >
                  <X />
                </Button>
              ) : null}
              <Button type="button" variant="secondary" asChild>
                <label className="cursor-pointer">
                  <ImagePlus />
                  {coverPreview ? "변경" : "추가"}
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={handleCoverChange}
                  />
                </label>
              </Button>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            5MB 이하 이미지. 실제 업로드는 저장 기능과 함께 제공될 예정이에요.
          </p>
        </div>

        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>이벤트 제목</FormLabel>
              <FormControl>
                <Input
                  placeholder="예: 서연이 생일 파티"
                  className="h-12"
                  {...field}
                />
              </FormControl>
              <FormDescription className="text-right">
                {title.length}/50
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="eventDate"
          render={({ field }) => (
            <FormItem>
              <FormLabel>날짜와 시간</FormLabel>
              <FormControl>
                <Input type="datetime-local" className="h-12" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="location"
          render={({ field }) => (
            <FormItem>
              <FormLabel>장소</FormLabel>
              <FormControl>
                <Input
                  placeholder="예: 홍대 파티룸 루프"
                  className="h-12"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                설명 <span className="text-muted-foreground">(선택)</span>
              </FormLabel>
              <FormControl>
                <Textarea
                  rows={5}
                  placeholder="준비물, 회비, 공지 등을 적어 주세요"
                  {...field}
                />
              </FormControl>
              <FormDescription className="text-right">
                {description.length}/500
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" size="lg" className="w-full" disabled={isPending}>
          {isPending
            ? "저장 중..."
            : mode === "edit"
              ? "수정 완료"
              : "이벤트 생성"}
        </Button>
      </form>
    </Form>
  );
}
