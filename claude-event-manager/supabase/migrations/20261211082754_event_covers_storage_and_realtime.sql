-- Phase 3 Task 007: 커버 이미지 Storage와 참여자 Realtime

-- 1. event-covers 공개 버킷 (이미지만, 5MB 이하)
--    공개 버킷은 public URL로 누구나 읽을 수 있으므로 공개 조회(목록) 정책은 두지 않는다.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'event-covers',
  'event-covers',
  true,
  5 * 1024 * 1024,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
);

-- 2. 경로 규칙: <사용자 id>/<파일명>. 본인 폴더에만 올리고 지울 수 있다
create policy "커버 이미지 조회: 본인 폴더"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'event-covers'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "커버 이미지 업로드: 본인 폴더"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'event-covers'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "커버 이미지 수정: 본인 폴더"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'event-covers'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'event-covers'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "커버 이미지 삭제: 본인 폴더"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'event-covers'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

-- 3. 참여자 변경을 Realtime으로 전달 (구독자는 RLS에 따라 같은 이벤트 멤버만 받는다)
alter publication supabase_realtime add table public.event_participants;
