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
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";

const PASSWORD_MIN_LENGTH = 8;

export function SignupForm() {
  const [status, setStatus] = useState("");

  function handleInput(event: React.FormEvent<HTMLFormElement>) {
    setStatus("");
    // 비밀번호와 확인 값이 다르면 브라우저 기본 검증으로 제출을 막습니다.
    const form = event.currentTarget;
    const password = form.elements.namedItem("password") as HTMLInputElement;
    const confirm = form.elements.namedItem(
      "passwordConfirm",
    ) as HTMLInputElement;
    confirm.setCustomValidity(
      confirm.value && confirm.value !== password.value
        ? "비밀번호가 일치하지 않습니다."
        : "",
    );
  }

  function handleSubmit(formData: FormData) {
    // 실제 서비스에서는 여기서 회원가입 API를 호출하세요.
    const name = String(formData.get("name")).trim();
    setStatus(
      `${name}님, 가입 요청을 확인했습니다. (예제이므로 전송되지 않습니다)`,
    );
  }

  return (
    <Card className="w-full max-w-sm shadow-sm [--card-spacing:--spacing(6)]">
      <CardHeader className="text-center">
        <CardTitle className="text-xl font-semibold tracking-tight">
          <h1>회원가입</h1>
        </CardTitle>
        <CardDescription className="break-keep">
          정보를 입력해 새 계정을 만드세요.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {/* onSubmit과 달리 action은 hydration 전에 제출해도 입력값이 URL에 노출되지 않습니다. */}
        <form action={handleSubmit} onInput={handleInput}>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="signup-name">이름</FieldLabel>
              <Input
                id="signup-name"
                name="name"
                autoComplete="name"
                placeholder="홍길동"
                required
                pattern=".*\S.*"
                title="공백이 아닌 글자를 입력하세요."
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="signup-email">이메일</FieldLabel>
              <Input
                id="signup-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="name@example.com"
                required
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="signup-password">비밀번호</FieldLabel>
              <Input
                id="signup-password"
                name="password"
                type="password"
                autoComplete="new-password"
                minLength={PASSWORD_MIN_LENGTH}
                aria-describedby="signup-password-hint"
                required
              />
              <FieldDescription id="signup-password-hint">
                {PASSWORD_MIN_LENGTH}자 이상 입력하세요.
              </FieldDescription>
            </Field>
            <Field>
              <FieldLabel htmlFor="signup-password-confirm">
                비밀번호 확인
              </FieldLabel>
              <Input
                id="signup-password-confirm"
                name="passwordConfirm"
                type="password"
                autoComplete="new-password"
                required
              />
            </Field>
            <div className="flex flex-col gap-3">
              <Button type="submit" size="lg" className="w-full">
                회원가입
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
              이미 계정이 있으신가요?
            </FieldSeparator>
            <Button variant="outline" size="lg" className="w-full" asChild>
              <Link href="/login">로그인</Link>
            </Button>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}
