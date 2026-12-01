import type { Metadata } from "next";

import { ContactForm } from "@/components/examples/contact-form";
import { DeleteDialog } from "@/components/examples/delete-dialog";
import { SearchList } from "@/components/examples/search-list";

export const metadata: Metadata = {
  title: "예제",
  description: "컴포넌트를 조합한 사용 예제",
};

const examples = [
  {
    title: "문의 폼",
    description: "브라우저 기본 검증을 사용하고 제출 결과를 알려줍니다.",
    Component: ContactForm,
  },
  {
    title: "검색 목록",
    description: "입력하는 즉시 이름과 분류로 목록을 거릅니다.",
    Component: SearchList,
  },
  {
    title: "삭제 확인",
    description: "다이얼로그로 확인한 뒤 항목을 삭제합니다.",
    Component: DeleteDialog,
  },
];

export default function ExamplesPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">예제</h1>
      <p className="mt-2 break-keep text-muted-foreground">
        컴포넌트를 조합한 사용 예제입니다. 코드는{" "}
        <code className="font-mono text-sm text-foreground">
          src/components/examples
        </code>
        에 있습니다.
      </p>
      <div className="mt-10 divide-y border-t">
        {examples.map(({ title, description, Component }) => (
          <section key={title} className="grid gap-6 py-10 md:grid-cols-2">
            <div>
              <h2 className="text-lg font-semibold">{title}</h2>
              <p className="mt-2 text-sm break-keep text-muted-foreground">
                {description}
              </p>
            </div>
            <Component />
          </section>
        ))}
      </div>
    </div>
  );
}
