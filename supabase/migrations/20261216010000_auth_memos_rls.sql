-- 인증 도입: 메모를 사용자별로 분리하고 anon 접근을 차단한다.
-- 주의: 적용 즉시 user_id가 NULL인 기존 메모는 누구에게도 보이지 않는다.
--       가입 후 별도의 일회성 SQL로 소유자를 지정한 뒤, 후속 마이그레이션에서 NOT NULL을 건다.

-- 새 메모는 로그인한 사용자의 id가 자동으로 들어간다.
alter table public.memos
  alter column user_id set default auth.uid();

-- 사용자가 삭제되면 그 사용자의 메모도 함께 삭제한다 (고아 데이터 방지).
alter table public.memos
  drop constraint memos_user_id_fkey,
  add constraint memos_user_id_fkey
    foreign key (user_id) references auth.users (id) on delete cascade;

-- 기존 공개 정책 제거
drop policy "memos_select_public" on public.memos;
drop policy "memos_insert_public" on public.memos;
drop policy "memos_update_public" on public.memos;
drop policy "memos_delete_public" on public.memos;

-- 본인 메모만 접근 (anon에는 정책이 없으므로 접근 불가)
create policy "memos_select_own" on public.memos
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "memos_insert_own" on public.memos
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "memos_update_own" on public.memos
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "memos_delete_own" on public.memos
  for delete to authenticated
  using ((select auth.uid()) = user_id);
