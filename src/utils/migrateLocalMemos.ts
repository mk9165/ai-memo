import { v4 as uuidv4, validate as isUuid } from 'uuid'
import { Memo } from '@/types/memo'
import { localStorageUtils } from '@/utils/localStorage'
import { memoRepository } from '@/utils/memoRepository'

// StrictMode 등으로 동시에 두 번 호출돼도 이전은 한 번만 실행
let inFlight: Promise<number> | null = null

const run = async (): Promise<number> => {
  const localMemos = localStorageUtils.getMemos()
  if (localMemos.length === 0) return 0

  // 샘플 데이터 등 uuid가 아닌 id는 새 uuid v4로 교체
  const memos: Memo[] = localMemos.map(memo => ({
    ...memo,
    id: isUuid(memo.id) ? memo.id : uuidv4(),
    tags: memo.tags ?? [],
  }))

  // upsert가 성공한 뒤에만 LocalStorage 원본을 삭제한다 (실패 시 데이터 보존)
  await memoRepository.upsertMemos(memos)
  localStorageUtils.clearMemos()
  return memos.length
}

/** LocalStorage 메모를 Supabase로 이전하고 원본을 삭제한다. 이전한 개수를 반환. */
export const migrateLocalMemos = (): Promise<number> => {
  if (typeof window === 'undefined') return Promise.resolve(0)

  if (!inFlight) {
    inFlight = run().finally(() => {
      inFlight = null
    })
  }
  return inFlight
}
