import { EventForm } from "@/components/events/event-form";
import { PageHeader } from "@/components/layout/page-header";

// 이벤트 생성 페이지 (F001, F009)
export default function NewEventPage() {
  return (
    <>
      <PageHeader
        title="새 이벤트 만들기"
        description="만들면 초대 링크가 자동으로 생겨요."
      />
      <EventForm mode="create" />
    </>
  );
}
