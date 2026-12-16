import { Memo } from '@/types/memo'

// 요약 생성 시점의 content와 현재 content가 같은지 비교하기 위한 해시 (djb2)
export const summaryUtils = {
  hashContent: (content: string): string => {
    let hash = 5381
    for (let i = 0; i < content.length; i++) {
      hash = ((hash << 5) + hash + content.charCodeAt(i)) | 0
    }
    return (hash >>> 0).toString(36)
  },

  // 요약이 있고, 요약 이후 content가 바뀐 경우에만 true (제목/태그 수정은 무관)
  isStale: (memo: Memo): boolean => {
    if (!memo.summary) return false
    return memo.summary.sourceHash !== summaryUtils.hashContent(memo.content)
  },
}
