import { Mail } from "lucide-react";
import type { Metadata } from "next";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const metadata: Metadata = {
  title: "컴포넌트",
  description: "스타터킷에 포함된 UI 컴포넌트 예시",
};

function Example({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <h2 className="text-lg font-semibold">{title}</h2>
      <div className="mt-4 flex flex-wrap items-center gap-3">{children}</div>
    </section>
  );
}

export default function ComponentsPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-10 px-4 py-16">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">컴포넌트</h1>
        <p className="mt-2 break-keep text-muted-foreground">
          드롭다운은 헤더의 테마 메뉴, 시트는 모바일 메뉴에서 볼 수 있습니다.
        </p>
      </div>
      <Separator />

      <Example title="버튼">
        <Button>기본</Button>
        <Button variant="secondary">보조</Button>
        <Button variant="outline">외곽선</Button>
        <Button variant="ghost">고스트</Button>
        <Button variant="destructive">삭제</Button>
        <Button disabled>비활성</Button>
        <Button>
          <Mail />
          아이콘
        </Button>
      </Example>

      <Example title="배지">
        <Badge>기본</Badge>
        <Badge variant="secondary">보조</Badge>
        <Badge variant="outline">외곽선</Badge>
        <Badge variant="destructive">오류</Badge>
      </Example>

      <Example title="입력">
        <div className="grid w-full max-w-sm gap-2">
          <Label htmlFor="email">이메일</Label>
          <Input id="email" type="email" placeholder="name@example.com" />
        </div>
      </Example>

      <Example title="카드">
        <Card className="w-full max-w-sm">
          <CardHeader>
            <CardTitle>카드 제목</CardTitle>
            <CardDescription>카드 설명</CardDescription>
          </CardHeader>
          <CardContent>카드 본문입니다.</CardContent>
        </Card>
      </Example>

      <Example title="탭">
        <Tabs defaultValue="overview">
          <TabsList>
            <TabsTrigger value="overview">개요</TabsTrigger>
            <TabsTrigger value="details">상세</TabsTrigger>
          </TabsList>
          <TabsContent value="overview">개요 내용입니다.</TabsContent>
          <TabsContent value="details">상세 내용입니다.</TabsContent>
        </Tabs>
      </Example>

      <Example title="다이얼로그">
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline">열기</Button>
          </DialogTrigger>
          <DialogContent showCloseButton={false}>
            <DialogHeader>
              <DialogTitle>다이얼로그</DialogTitle>
              <DialogDescription>
                Esc 키나 닫기 버튼으로 닫을 수 있습니다.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">닫기</Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </Example>

      <Example title="스켈레톤">
        <Skeleton className="size-10 rounded-full" />
        <Skeleton className="h-4 w-48" />
      </Example>
    </div>
  );
}
