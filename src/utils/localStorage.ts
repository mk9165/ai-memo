import { Memo } from '@/types/memo'

// Supabase 전환 이전 데이터 호환용. 신규 저장에는 사용하지 않는다.
const STORAGE_KEY = 'memo-app-memos'

export const localStorageUtils = {
  // 이전 대상 메모 가져오기
  getMemos: (): Memo[] => {
    if (typeof window === 'undefined') return []

    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      const parsed: unknown = stored ? JSON.parse(stored) : []
      return Array.isArray(parsed) ? (parsed as Memo[]) : []
    } catch (error) {
      console.error('Error loading memos from localStorage:', error)
      return []
    }
  },

  // 이전 완료 후 원본 삭제
  clearMemos: (): void => {
    if (typeof window === 'undefined') return

    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch (error) {
      console.error('Error clearing memos from localStorage:', error)
    }
  },
}
