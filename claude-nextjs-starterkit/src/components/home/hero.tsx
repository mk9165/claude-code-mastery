import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";

export function Hero() {
  return (
    <section className="mx-auto max-w-5xl px-4 py-24 md:py-32">
      <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-balance break-keep md:text-5xl">
        설정은 끝났습니다. 바로 만들기 시작하세요.
      </h1>
      <p className="mt-6 max-w-xl text-lg break-keep text-muted-foreground">
        {siteConfig.description}
      </p>
      <Button asChild size="lg" className="mt-8">
        <Link href="/components">
          컴포넌트 보기
          <ArrowRight />
        </Link>
      </Button>
    </section>
  );
}
