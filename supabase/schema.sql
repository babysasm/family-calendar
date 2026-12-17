-- 우리 가족 달력 : events 테이블 + 제약 + RLS 정책
-- Supabase > SQL Editor > New query 에 이 파일 전체를 붙여넣고 Run 하세요.
-- 실행 후 "Success. No rows returned" 가 나오면 정상입니다.

create table if not exists events (
  id         uuid primary key default gen_random_uuid(),

  -- 가족 구성원. 이름을 바꾸려면 아래 목록과 lib/members.ts 를 함께 고쳐야 합니다.
  member     text not null check (member in ('엄마','아빠','진','원','민')),

  title      text not null check (char_length(title) between 1 and 40),
  event_date date not null,

  all_day    boolean not null default false,
  start_time time,
  end_time   time,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  -- 종일 일정이면 시간이 없어야 하고, 종일이 아니면 시작 시간이 있어야 합니다.
  constraint events_time_rule check (
    (all_day = true  and start_time is null and end_time is null)
    or
    (all_day = false and start_time is not null)
  ),

  -- 제목 앞뒤에 공백이 없어야 합니다. (공백만 있는 제목이 저장되는 것을 막음)
  constraint events_title_trimmed check (title = btrim(title, E' \t\n\r')),

  -- 종료 시간은 시작 시간보다 뒤여야 합니다.
  constraint events_time_order check (
    end_time is null or start_time is null or end_time > start_time
  )
);

-- 같은 가족 / 같은 날짜 / 같은 시작 시간 / 같은 제목의 일정은 하나만 (중복 방지)
create unique index if not exists events_no_duplicate_idx
  on events (member, event_date, coalesce(start_time, '00:00'::time), title);

-- 달력은 "그 달의 일정"을 한꺼번에 가져오므로 날짜에 인덱스를 둡니다.
create index if not exists events_event_date_idx
  on events (event_date);


-- ===== 보안 (RLS) =====
-- RLS = Row Level Security. "누가 무엇을 할 수 있는지" 정하는 규칙입니다.
-- 이 앱은 로그인이 없어서 네 가지를 모두 허용하지만, RLS 자체는 반드시 켜 둡니다.

alter table events enable row level security;

-- 로그인 없는 사용자(anon)에게 테이블 사용 권한을 줘야 "permission denied"(42501) 오류가 나지 않습니다.
grant select, insert, update, delete on table public.events to anon;

-- 아래 drop 4줄은 이 파일을 두 번 실행해도 "already exists" 오류가 나지 않게 하는 안전장치입니다.
drop policy if exists "anyone can read"   on events;
drop policy if exists "anyone can insert" on events;
drop policy if exists "anyone can update" on events;
drop policy if exists "anyone can delete" on events;

create policy "anyone can read"   on events for select using (true);
create policy "anyone can insert" on events for insert with check (true);
create policy "anyone can update" on events for update using (true) with check (true);
create policy "anyone can delete" on events for delete using (true);


-- ===== 참고 =====
-- 가족 이름을 바꾸고 싶을 때 (예: '민' → '민지') 실행할 명령:
--   alter table events drop constraint events_member_check;
--   alter table events add  constraint events_member_check
--     check (member in ('엄마','아빠','진','원','민지'));
-- 바꾼 뒤 lib/members.ts 의 이름도 똑같이 고쳐야 합니다.
