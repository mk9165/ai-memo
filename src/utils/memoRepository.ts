import { Memo, MemoSummary } from '@/types/memo'
import { supabase } from '@/utils/supabase'

/** public.memos 테이블 행 (snake_case) */
interface MemoRow {
  id: string
  user_id?: string | null
  title: string
  content: string
  category: string
  tags: string[]
  summary_text: string | null
  summary_generated_at: string | null
  summary_source_hash: string | null
  created_at: string
  updated_at: string
}

const TABLE = 'memos'

const rowToMemo = (row: MemoRow): Memo => {
  const memo: Memo = {
    id: row.id,
    title: row.title,
    content: row.content,
    category: row.category,
    tags: row.tags ?? [],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }

  if (row.summary_text && row.summary_generated_at && row.summary_source_hash) {
    memo.summary = {
      text: row.summary_text,
      generatedAt: row.summary_generated_at,
      sourceHash: row.summary_source_hash,
    }
  }

  return memo
}

const memoToRow = (memo: Memo): MemoRow => ({
  id: memo.id,
  title: memo.title,
  content: memo.content,
  category: memo.category,
  tags: memo.tags,
  summary_text: memo.summary?.text ?? null,
  summary_generated_at: memo.summary?.generatedAt ?? null,
  summary_source_hash: memo.summary?.sourceHash ?? null,
  created_at: memo.createdAt,
  updated_at: memo.updatedAt,
})

export const memoRepository = {
  // 모든 메모 조회 (최신순)
  getMemos: async (): Promise<Memo[]> => {
    const { data, error } = await supabase
      .from(TABLE)
      .select('*')
      .order('created_at', { ascending: false })

    if (error) throw error
    return (data as MemoRow[]).map(rowToMemo)
  },

  // 메모 추가
  addMemo: async (memo: Memo): Promise<void> => {
    const { error } = await supabase.from(TABLE).insert(memoToRow(memo))
    if (error) throw error
  },

  // 메모 수정 (요약 컬럼은 건드리지 않음)
  updateMemo: async (memo: Memo): Promise<void> => {
    const { error } = await supabase
      .from(TABLE)
      .update({
        title: memo.title,
        content: memo.content,
        category: memo.category,
        tags: memo.tags,
        updated_at: memo.updatedAt,
      })
      .eq('id', memo.id)
    if (error) throw error
  },

  // AI 요약 저장 (updated_at 유지)
  saveSummary: async (id: string, summary: MemoSummary): Promise<void> => {
    const { error } = await supabase
      .from(TABLE)
      .update({
        summary_text: summary.text,
        summary_generated_at: summary.generatedAt,
        summary_source_hash: summary.sourceHash,
      })
      .eq('id', id)
    if (error) throw error
  },

  // 메모 삭제
  deleteMemo: async (id: string): Promise<void> => {
    const { error } = await supabase.from(TABLE).delete().eq('id', id)
    if (error) throw error
  },

  // 여러 메모를 한 번에 upsert (LocalStorage 이전용, 단일 요청이라 전부 성공하거나 전부 실패)
  upsertMemos: async (memos: Memo[]): Promise<void> => {
    if (memos.length === 0) return
    const { error } = await supabase
      .from(TABLE)
      // defaultToNull: false — 누락된 user_id가 NULL이 아니라 컬럼 기본값(auth.uid())을 쓰게 한다
      .upsert(memos.map(memoToRow), { onConflict: 'id', defaultToNull: false })
    if (error) throw error
  },
}
