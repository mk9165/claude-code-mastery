"use client";

import { useState } from "react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export function LoginForm() {
  const [status, setStatus] = useState("");

  function handleSubmit(formData: FormData) {
    // 실제 서비스에서는 여기서 인증 API를 호출하세요.
    const email = String(formData.get("email")).trim();
    setStatus(
      `${email} 계정으로 로그인을 요청했습니다. (예제이므로 전송되지 않습니다)`,
    );
  }

  return (
    <Card className="w-full max-w-sm shadow-sm [--card-spacing:--spacing(6)]">
      <CardHeader className="text-center">
        <CardTitle className="text-xl font-semibold tracking-tight">
          <h1>로그인</h1>
        </CardTitle>
        <CardDescription className="break-keep">
          이메일과 비밀번호를 입력해 계정에 로그인하세요.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {/* onSubmit과 달리 action은 hydration 전에 제출해도 입력값이 URL에 노출되지 않습니다. */}
        <form action={handleSubmit} onInput={() => setStatus("")}>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="login-email">이메일</FieldLabel>
              <Input
                id="login-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="name@example.com"
                required
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="login-password">비밀번호</FieldLabel>
              <Input
                id="login-password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
              />
            </Field>
            <div className="flex flex-col gap-3">
              <Button type="submit" size="lg" className="w-full">
                로그인
              </Button>
              {/* 화면 낭독기가 알리도록 비어 있어도 접근성 트리에 남깁니다. */}
              <p
                role="status"
                className="text-center text-sm break-keep text-muted-foreground empty:sr-only"
              >
                {status}
              </p>
            </div>
            {/* 생성된 구분선 문구는 bg-background라 다크 모드 카드 위에서 띠가 생깁니다. */}
            <FieldSeparator className="*:data-[slot=field-separator-content]:bg-card">
              계정이 없으신가요?
            </FieldSeparator>
            <Button variant="outline" size="lg" className="w-full" asChild>
              <Link href="/signup">회원가입</Link>
            </Button>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}
