'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { Memo, MemoSummary } from '@/types/memo'
import { summaryUtils } from '@/utils/summary'

export const SUMMARY_ERROR_MESSAGE =
  '요약을 생성하지 못했습니다. 잠시 후 다시 시도해 주세요.'

interface SummarizeResponse {
  summary?: string
}

// 메모 한 건의 AI 요약 생성 상태를 관리한다.
export const useMemoSummary = (
  memo: Memo | null,
  onSaveSummary: (id: string, summary: MemoSummary) => void
) => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const requestIdRef = useRef(0)
  const memoId = memo?.id ?? null

  // 보고 있는 메모가 바뀌거나 닫히면 진행 중 요청 결과의 UI 반영을 무효화
  useEffect(() => {
    requestIdRef.current += 1
    setLoading(false)
    setError(null)
  }, [memoId])

  const summarize = useCallback(async (): Promise<void> => {
    if (!memo || !memo.content.trim()) return

    const requestId = ++requestIdRef.current
    setLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: memo.title, content: memo.content }),
      })
      if (!response.ok) throw new Error(`status ${response.status}`)

      const data = (await response.json()) as SummarizeResponse
      if (!data.summary) throw new Error('empty summary')

      // 요청 도중 메모를 닫았더라도 결과는 해당 메모에 저장한다.
      onSaveSummary(memo.id, {
        text: data.summary,
        generatedAt: new Date().toISOString(),
        sourceHash: summaryUtils.hashContent(memo.content),
      })
      if (requestId === requestIdRef.current) setLoading(false)
    } catch (err) {
      console.error('Failed to summarize memo:', err)
      if (requestId === requestIdRef.current) {
        setError(SUMMARY_ERROR_MESSAGE)
        setLoading(false)
      }
    }
  }, [memo, onSaveSummary])

  return { loading, error, summarize }
}
