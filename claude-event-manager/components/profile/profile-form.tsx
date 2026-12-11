"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { updateProfile } from "@/lib/actions/profile";
import {
  profileFormSchema,
  type ProfileFormInput,
} from "@/lib/schemas/profile";

// 프로필 이름 수정 폼 (F011)
export function ProfileForm({ defaultName }: { defaultName: string }) {
  const [isPending, startTransition] = useTransition();
  const form = useForm<ProfileFormInput>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: { name: defaultName },
  });

  function onSubmit(values: ProfileFormInput) {
    startTransition(async () => {
      const result = await updateProfile(values);
      if (!result.ok) {
        const message = result.fieldErrors?.name?.[0];
        if (message) form.setError("name", { message });
        toast.error(result.error);
        return;
      }
      form.reset({ name: result.data.name });
      toast.success("이름을 저장했어요");
    });
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="space-y-3"
        noValidate
      >
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>이름</FormLabel>
              <div className="flex gap-2">
                <FormControl>
                  <Input className="h-12" {...field} />
                </FormControl>
                <Button
                  type="submit"
                  size="lg"
                  className="px-5"
                  disabled={isPending}
                >
                  {isPending ? "저장 중" : "저장"}
                </Button>
              </div>
              <FormMessage />
            </FormItem>
          )}
        />
      </form>
    </Form>
  );
}
