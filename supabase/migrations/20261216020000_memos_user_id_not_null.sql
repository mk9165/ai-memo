-- 기존 메모의 소유자 지정이 끝난 뒤 user_id를 필수로 만든다.
-- 전제: user_id가 NULL인 행이 없어야 한다 (있으면 이 마이그레이션은 실패한다).
alter table public.memos
  alter column user_id set not null;
