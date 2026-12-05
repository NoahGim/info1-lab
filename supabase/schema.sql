-- 정보과학1 Interactive Lab: 학습 기록 동기화용 테이블.
-- Supabase 대시보드 → SQL Editor 에 붙여 넣고 한 번 실행한다. 여러 번 실행해도 안전하다.

create table if not exists public.progress (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  data       jsonb not null,
  updated_at timestamptz not null default now()
);

-- Row Level Security: 로그인한 사용자는 자기 행만 읽고 쓸 수 있다.
alter table public.progress enable row level security;

drop policy if exists "progress_select_own" on public.progress;
create policy "progress_select_own" on public.progress
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "progress_insert_own" on public.progress;
create policy "progress_insert_own" on public.progress
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "progress_update_own" on public.progress;
create policy "progress_update_own" on public.progress
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "progress_delete_own" on public.progress;
create policy "progress_delete_own" on public.progress
  for delete to authenticated using ((select auth.uid()) = user_id);

-- 모의고사 리뷰: 응시 기록에 붙는 글. 대시보드(SQL Editor)에서만 넣고, 사용자는 자기 리뷰를 읽기만 한다.
create table if not exists public.reviews (
  id                   bigint generated always as identity primary key,
  user_id              uuid not null references auth.users (id) on delete cascade,
  exam_id              text not null,
  session_submitted_at bigint not null,
  data                 jsonb not null,
  created_at           timestamptz not null default now(),
  unique (user_id, exam_id, session_submitted_at)
);

alter table public.reviews enable row level security;

drop policy if exists "reviews_select_own" on public.reviews;
create policy "reviews_select_own" on public.reviews
  for select to authenticated using ((select auth.uid()) = user_id);
