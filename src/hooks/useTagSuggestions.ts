'use client'

import { useState, useCallback, useRef } from 'react'

export const TAG_SUGGEST_ERROR_MESSAGE =
  '태그를 추천하지 못했습니다. 잠시 후 다시 시도해 주세요.'

interface SuggestTagsInput {
  title: string
  content: string
  currentTags: string[]
}

interface SuggestTagsResponse {
  tags?: unknown
}

const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every(item => typeof item === 'string')

// 폼에서 AI 태그 추천 요청 상태와 추천 결과를 관리한다. (저장하지 않음)
export const useTagSuggestions = () => {
  const [suggestions, setSuggestions] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const requestIdRef = useRef(0)

  // 폼이 열리거나 편집 대상이 바뀔 때 초기화. 진행 중 요청 결과는 무시한다.
  const reset = useCallback((): void => {
    requestIdRef.current += 1
    setSuggestions([])
    setLoading(false)
    setError(null)
  }, [])

  const suggest = useCallback(
    async ({
      title,
      content,
      currentTags,
    }: SuggestTagsInput): Promise<void> => {
      if (!content.trim()) return

      const requestId = ++requestIdRef.current
      setLoading(true)
      setError(null)

      try {
        const response = await fetch('/api/suggest-tags', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title, content, currentTags }),
        })
        if (!response.ok) throw new Error(`status ${response.status}`)

        const data = (await response.json()) as SuggestTagsResponse
        if (!isStringArray(data.tags) || data.tags.length === 0) {
          throw new Error('invalid tags response')
        }

        if (requestId === requestIdRef.current) {
          setSuggestions(data.tags)
          setLoading(false)
        }
      } catch (err) {
        console.error('Failed to suggest tags:', err)
        if (requestId === requestIdRef.current) {
          setError(TAG_SUGGEST_ERROR_MESSAGE)
          setLoading(false)
        }
      }
    },
    []
  )

  return { suggestions, loading, error, suggest, reset }
}
