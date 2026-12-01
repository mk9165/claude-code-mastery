"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function ContactForm() {
  const [submittedName, setSubmittedName] = useState("");

  function handleSubmit(formData: FormData) {
    // 실제 서비스에서는 여기서 서버로 전송하세요.
    setSubmittedName(String(formData.get("name")).trim());
  }

  return (
    // onSubmit과 달리 action은 hydration 전에 제출해도 입력값이 URL에 노출되지 않습니다.
    <form
      action={handleSubmit}
      onInput={() => setSubmittedName("")}
      className="grid max-w-sm gap-4"
    >
      <div className="grid gap-2">
        <Label htmlFor="contact-name">이름</Label>
        <Input
          id="contact-name"
          name="name"
          autoComplete="name"
          required
          pattern=".*\S.*"
          title="공백이 아닌 글자를 입력하세요."
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="contact-email">이메일</Label>
        <Input
          id="contact-email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="name@example.com"
          required
        />
      </div>
      <Button type="submit" className="justify-self-start">
        보내기
      </Button>
      <p role="status" className="text-sm break-keep text-muted-foreground">
        {submittedName &&
          `${submittedName}님, 입력을 확인했습니다. (예제이므로 전송되지 않습니다)`}
      </p>
    </form>
  );
}
