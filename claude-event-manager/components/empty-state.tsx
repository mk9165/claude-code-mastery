import { Inbox } from "lucide-react";

import type { EmptyStateProps } from "@/types/components";

// 목록이 비었을 때의 안내
export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed px-6 py-12 text-center">
      <Inbox className="size-10 text-muted-foreground" aria-hidden />
      <div className="space-y-1">
        <p className="font-semibold">{title}</p>
        {description ? (
          <p className="text-sm text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {action}
    </div>
  );
}
