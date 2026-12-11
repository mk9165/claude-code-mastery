-- Phase 3 Task 007: 이벤트 스키마
-- profiles 확장(role), events·event_participants 테이블, 초대 코드 생성, 주최자 자동 참여, 인덱스, 목록용 뷰

-- 1. profiles: 역할 추가 (PRD의 users 역할을 profiles가 맡는다)
alter table public.profiles
  add column role text not null default 'user'
  constraint profiles_role_check check (role in ('user', 'admin'));

comment on column public.profiles.role is '사용자 역할 (user: 일반, admin: 관리자). 사용자가 직접 바꿀 수 없다';

-- 사용자는 이름·사진만 수정할 수 있다 (role·email 수정 불가)
revoke update on public.profiles from authenticated, anon;
grant update (display_name, avatar_url) on public.profiles to authenticated;

-- 2. 초대 코드 생성: 헷갈리는 문자(0, o, 1, l)를 뺀 소문자+숫자 8자
create function public.generate_invite_code()
returns text
language plpgsql
volatile
set search_path = ''
as $$
declare
  alphabet constant text := 'abcdefghijkmnpqrstuvwxyz23456789';
  bytes bytea := extensions.gen_random_bytes(8);
  code text := '';
begin
  for i in 0..7 loop
    code := code || substr(alphabet, (get_byte(bytes, i) % length(alphabet)) + 1, 1);
  end loop;
  return code;
end;
$$;

comment on function public.generate_invite_code() is '이벤트 초대 코드 8자 생성 (events.invite_code 기본값)';

-- 3. events
create table public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null constraint events_title_length check (char_length(title) between 1 and 50),
  description text constraint events_description_length check (char_length(description) <= 500),
  location text not null constraint events_location_length check (char_length(location) between 1 and 100),
  event_date timestamptz not null,
  cover_image_url text,
  invite_code text not null unique default public.generate_invite_code(),
  created_by uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.events is '이벤트. 상태(예정/진행 중/종료)는 저장하지 않고 event_date로 계산한다';
comment on column public.events.invite_code is '초대 링크 코드 (/join/{invite_code})';
comment on column public.events.created_by is '주최자';

alter table public.events enable row level security;

create trigger events_set_updated_at
  before update on public.events
  for each row execute function public.set_updated_at();

-- 4. event_participants
create table public.event_participants (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role text not null default 'participant'
    constraint event_participants_role_check check (role in ('host', 'participant')),
  joined_at timestamptz not null default now(),
  constraint event_participants_event_user_unique unique (event_id, user_id)
);

comment on table public.event_participants is '이벤트 참여자. 주최자도 role=host 행으로 들어간다';

alter table public.event_participants enable row level security;

-- 5. 이벤트를 만들면 주최자를 host로 자동 등록
create function public.add_event_host()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.event_participants (event_id, user_id, role)
  values (new.id, new.created_by, 'host');
  return new;
end;
$$;

comment on function public.add_event_host() is '이벤트 생성 시 주최자를 참여자(host)로 등록하는 트리거 함수';

create trigger events_add_host
  after insert on public.events
  for each row execute function public.add_event_host();

-- 6. 인덱스 (invite_code는 unique 제약이 인덱스를 만든다, event_id는 unique 제약의 앞 컬럼으로 커버)
create index events_created_by_idx on public.events (created_by);
create index events_event_date_idx on public.events (event_date);
create index event_participants_user_id_idx on public.event_participants (user_id);

-- 7. 목록용 뷰 (security_invoker: 조회하는 사용자의 RLS를 그대로 따른다)
create view public.event_summaries
with (security_invoker = true)
as
select
  e.*,
  (select count(*)::int from public.event_participants p where p.event_id = e.id) as participant_count,
  h.display_name as host_name,
  h.avatar_url as host_avatar_url
from public.events e
join public.profiles h on h.id = e.created_by;

comment on view public.event_summaries is '이벤트 + 참여자 수 + 주최자 정보 (목록·관리자 테이블용)';

create view public.profile_summaries
with (security_invoker = true)
as
select
  pr.*,
  (select count(*)::int from public.event_participants p
    where p.user_id = pr.id and p.role = 'host') as hosted_count,
  (select count(*)::int from public.event_participants p
    where p.user_id = pr.id and p.role = 'participant') as joined_count,
  (select count(*)::int from public.event_participants p
    where p.user_id = pr.id) as event_count
from public.profiles pr;

comment on view public.profile_summaries is '사용자 + 주최·참여 이벤트 수 (관리자 사용자 테이블용)';
