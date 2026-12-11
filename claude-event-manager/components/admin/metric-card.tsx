import type { MetricCardProps } from "@/types/components";

// 관리자 지표 카드 (F012): 둥근 모서리 12px, shadow-sm, 내부 여백 24px, 아이콘 32px
export function MetricCard({ label, value, icon: Icon }: MetricCardProps) {
  return (
    <div className="flex items-center gap-4 rounded-xl bg-card p-6 text-card-foreground shadow-xs">
      <div className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-primary/10">
        <Icon className="size-8 text-primary" aria-hidden />
      </div>
      <div>
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="text-2xl font-bold tabular-nums">
          {value.toLocaleString("ko-KR")}
        </p>
      </div>
    </div>
  );
}
