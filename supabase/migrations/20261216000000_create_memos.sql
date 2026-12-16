-- memos 테이블: LocalStorage 메모를 Supabase로 이전하기 위한 스키마
-- 접근 모델: 로그인 없는 공용 저장소 (anon CRUD 허용). user_id는 추후 인증 도입 대비용 nullable 컬럼.

create table public.memos (
  id uuid primary key,                       -- 클라이언트에서 생성한 uuid v4
  user_id uuid references auth.users (id) on delete set null,
  title text not null default '',
  content text not null default '',
  category text not null default 'other',
  tags text[] not null default '{}',
  summary_text text,
  summary_generated_at timestamptz,
  summary_source_hash text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index memos_created_at_idx on public.memos (created_at desc);
create index memos_category_idx on public.memos (category);
create index memos_user_id_idx on public.memos (user_id);

alter table public.memos enable row level security;

-- 경고: 아래 정책은 URL을 아는 누구나 모든 메모를 읽고 수정하고 삭제할 수 있게 한다.
-- 인증 도입 시 이 정책들을 user_id = auth.uid() 기반으로 교체할 것.
create policy "memos_select_public" on public.memos
  for select to anon, authenticated using (true);

create policy "memos_insert_public" on public.memos
  for insert to anon, authenticated with check (true);

create policy "memos_update_public" on public.memos
  for update to anon, authenticated using (true) with check (true);

create policy "memos_delete_public" on public.memos
  for delete to anon, authenticated using (true);
