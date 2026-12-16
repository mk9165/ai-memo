/** AI 요약 결과 (메모에 함께 저장) */
export interface MemoSummary {
  /** 마크다운 불릿 요약 */
  text: string
  /** 요약 생성 시각 (ISO 8601) */
  generatedAt: string
  /** 요약 생성 시점 content의 해시. 현재 content와 다르면 오래된 요약 */
  sourceHash: string
}

export interface Memo {
  id: string
  title: string
  content: string
  category: string
  tags: string[]
  createdAt: string
  updatedAt: string
  /** AI 요약 (없을 수 있음: 기존 메모 하위 호환) */
  summary?: MemoSummary
}

export interface MemoFormData {
  title: string
  content: string
  category: string
  tags: string[]
}

export type MemoCategory = 'personal' | 'work' | 'study' | 'idea' | 'other'

export const MEMO_CATEGORIES: Record<MemoCategory, string> = {
  personal: '개인',
  work: '업무',
  study: '학습',
  idea: '아이디어',
  other: '기타',
}

export const DELETE_CONFIRM_MESSAGE = '정말로 이 메모를 삭제하시겠습니까?'

export const DEFAULT_CATEGORIES = Object.keys(MEMO_CATEGORIES) as MemoCategory[]
