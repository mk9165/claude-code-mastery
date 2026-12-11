-- Phase 3 Task 007: RLS 정책과 RPC 함수
-- 권한 헬퍼는 API로 노출되지 않는 private 스키마에 두고, 앱이 호출하는 RPC만 public에 둔다.

-- 1. 권한 헬퍼 (security definer: 정책 안에서 다른 테이블을 RLS 재귀 없이 조회)
create schema if not exists private;
grant usage on schema private to authenticated;

create function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

create function private.is_event_member(target_event_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.event_participants
    where event_id = target_event_id and user_id = (select auth.uid())
  );
$$;

create function private.is_event_host(target_event_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.event_participants
    where event_id = target_event_id
      and user_id = (select auth.uid())
      and role = 'host'
  );
$$;

-- 같은 이벤트에 함께 참여한 사용자인지 (참여자 목록에서 이름·사진을 보여 주기 위함)
create function private.shares_event_with(target_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.event_participants mine
    join public.event_participants theirs on theirs.event_id = mine.event_id
    where mine.user_id = (select auth.uid()) and theirs.user_id = target_user_id
  );
$$;

revoke all on all functions in schema private from public;
grant execute on all functions in schema private to authenticated;

-- 2. events 정책: 주최자·참여자만 조회, 쓰기는 주최자만, 관리자는 조회·삭제
create policy "이벤트 조회: 참여자와 관리자"
  on public.events for select to authenticated
  using ((select private.is_event_member(id)) or (select private.is_admin()));

create policy "이벤트 생성: 본인이 주최자"
  on public.events for insert to authenticated
  with check (created_by = (select auth.uid()));

create policy "이벤트 수정: 주최자"
  on public.events for update to authenticated
  using ((select private.is_event_host(id)))
  with check ((select private.is_event_host(id)));

create policy "이벤트 삭제: 주최자와 관리자"
  on public.events for delete to authenticated
  using ((select private.is_event_host(id)) or (select private.is_admin()));

-- 3. event_participants 정책: 같은 이벤트 멤버와 관리자만 조회. 참여는 join_event RPC, 주최자 행은 트리거
create policy "참여자 조회: 같은 이벤트 멤버와 관리자"
  on public.event_participants for select to authenticated
  using ((select private.is_event_member(event_id)) or (select private.is_admin()));

create policy "참여자 삭제: 관리자"
  on public.event_participants for delete to authenticated
  using ((select private.is_admin()));

-- 4. profiles 조회 정책 확장: 본인 + 같은 이벤트 멤버 + 관리자
drop policy "본인 프로필 조회" on public.profiles;

create policy "프로필 조회: 본인, 같은 이벤트 멤버, 관리자"
  on public.profiles for select to authenticated
  using (
    id = (select auth.uid())
    or (select private.shares_event_with(id))
    or (select private.is_admin())
  );

-- 5. 초대 미리보기 (비로그인 포함): 초대 코드를 아는 사람만 요약 정보를 본다
create function public.get_event_invite_preview(code text)
returns table (
  id uuid,
  title text,
  location text,
  event_date timestamptz,
  cover_image_url text,
  host_id uuid,
  host_name text,
  host_avatar_url text,
  participant_count int
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    e.id, e.title, e.location, e.event_date, e.cover_image_url,
    h.id, h.display_name, h.avatar_url,
    (select count(*)::int from public.event_participants p where p.event_id = e.id)
  from public.events e
  join public.profiles h on h.id = e.created_by
  where e.invite_code = code;
$$;

comment on function public.get_event_invite_preview(text) is '초대 링크 미리보기. 초대 코드로만 조회 가능 (F004)';

-- 6. 초대 코드로 참여 (중복 참여는 unique 제약으로 무시)
create function public.join_event(code text)
returns table (event_id uuid, already_joined boolean)
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  target_id uuid;
  inserted_count int;
begin
  if (select auth.uid()) is null then
    raise exception '로그인이 필요해요' using errcode = '42501';
  end if;

  select e.id into target_id from public.events e where e.invite_code = code;
  if target_id is null then
    raise exception '유효하지 않은 초대 링크예요' using errcode = 'P0002';
  end if;

  insert into public.event_participants (event_id, user_id, role)
  values (target_id, (select auth.uid()), 'participant')
  on conflict on constraint event_participants_event_user_unique do nothing;
  get diagnostics inserted_count = row_count;

  return query select target_id, inserted_count = 0;
end;
$$;

comment on function public.join_event(text) is '초대 코드로 이벤트 참여. 이미 참여 중이면 already_joined=true (F004)';

-- 7. 관리자 RPC (함수 안에서 관리자 여부를 먼저 확인)
create function public.admin_dashboard_metrics()
returns json
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  today_start timestamptz := date_trunc('day', now() at time zone 'Asia/Seoul') at time zone 'Asia/Seoul';
begin
  if not private.is_admin() then
    raise exception '관리자 권한이 필요해요' using errcode = '42501';
  end if;

  return json_build_object(
    'eventsToday', (select count(*) from public.events where created_at >= today_start),
    'eventsThisWeek', (select count(*) from public.events where created_at >= today_start - interval '6 days'),
    'eventsThisMonth', (select count(*) from public.events where created_at >= today_start - interval '29 days'),
    'eventsTotal', (select count(*) from public.events),
    'usersToday', (select count(*) from public.profiles where created_at >= today_start),
    'usersThisWeek', (select count(*) from public.profiles where created_at >= today_start - interval '6 days'),
    'usersTotal', (select count(*) from public.profiles)
  );
end;
$$;

comment on function public.admin_dashboard_metrics() is '관리자 대시보드 지표 (KST 기준, F012)';

create function public.admin_daily_stats(days int)
returns table (day date, events int, users int)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  today date := (now() at time zone 'Asia/Seoul')::date;
begin
  if not private.is_admin() then
    raise exception '관리자 권한이 필요해요' using errcode = '42501';
  end if;
  if days < 1 or days > 366 then
    raise exception '기간은 1~366일이어야 해요' using errcode = '22023';
  end if;

  return query
  select
    d::date,
    (select count(*)::int from public.events e
      where (e.created_at at time zone 'Asia/Seoul')::date = d::date),
    (select count(*)::int from public.profiles p
      where (p.created_at at time zone 'Asia/Seoul')::date = d::date)
  from generate_series(today - (days - 1), today, interval '1 day') as d
  order by 1;
end;
$$;

comment on function public.admin_daily_stats(int) is '관리자 통계: KST 일별 이벤트 생성·가입 수 (F015)';

create function public.admin_delete_user(target_user_id uuid)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  if not private.is_admin() then
    raise exception '관리자 권한이 필요해요' using errcode = '42501';
  end if;
  if target_user_id = (select auth.uid()) then
    raise exception '본인 계정은 삭제할 수 없어요' using errcode = '42501';
  end if;

  -- auth.users 삭제 시 profiles → events·event_participants가 cascade로 함께 삭제된다
  delete from auth.users where id = target_user_id;
end;
$$;

comment on function public.admin_delete_user(uuid) is '관리자 사용자 삭제 (본인 제외, F014)';

-- 8. 실행 권한: 기본(public) 권한을 회수하고 필요한 역할에만 부여
revoke execute on function public.get_event_invite_preview(text) from public, anon, authenticated;
revoke execute on function public.join_event(text) from public, anon, authenticated;
revoke execute on function public.admin_dashboard_metrics() from public, anon, authenticated;
revoke execute on function public.admin_daily_stats(int) from public, anon, authenticated;
revoke execute on function public.admin_delete_user(uuid) from public, anon, authenticated;
revoke execute on function public.generate_invite_code() from public, anon, authenticated;
revoke execute on function public.add_event_host() from public, anon, authenticated;

grant execute on function public.get_event_invite_preview(text) to anon, authenticated;
grant execute on function public.join_event(text) to authenticated;
grant execute on function public.admin_dashboard_metrics() to authenticated;
grant execute on function public.admin_daily_stats(int) to authenticated;
grant execute on function public.admin_delete_user(uuid) to authenticated;
-- events.invite_code 기본값 계산에 필요
grant execute on function public.generate_invite_code() to authenticated;
