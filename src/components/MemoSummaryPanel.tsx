'use client'

import { MemoSummary } from '@/types/memo'
import MarkdownContent from './MarkdownContent'

interface MemoSummaryPanelProps {
  summary?: MemoSummary
  isStale: boolean
  loading: boolean
  error: string | null
  /** 요약할 내용이 없으면 버튼 비활성화 */
  disabled: boolean
  onSummarize: () => void
}

export default function MemoSummaryPanel({
  summary,
  isStale,
  loading,
  error,
  disabled,
  onSummarize,
}: MemoSummaryPanelProps) {
  const buttonLabel = loading
    ? '요약 중...'
    : error
      ? '다시 시도'
      : summary
        ? '다시 요약'
        : 'AI 요약'

  return (
    <section
      aria-label="AI 요약"
      className="mb-6 rounded-lg border border-blue-100 bg-blue-50 p-4"
      data-testid="memo-summary-panel"
    >
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-sm font-semibold text-blue-900">✨ AI 요약</h3>
        <button
          type="button"
          onClick={onSummarize}
          disabled={disabled || loading}
          className="px-3 py-1.5 text-xs font-medium text-blue-700 bg-white border border-blue-200 rounded-lg hover:bg-blue-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          data-testid="memo-summary-btn"
        >
          {buttonLabel}
        </button>
      </div>

      {error && (
        <p
          role="alert"
          className="mt-3 text-sm text-red-600"
          data-testid="memo-summary-error"
        >
          {error}
        </p>
      )}

      {summary && (
        <div className="mt-3" data-testid="memo-summary-content">
          {isStale && (
            <p
              className="mb-2 inline-block rounded-md bg-amber-100 px-2 py-1 text-xs text-amber-800"
              data-testid="memo-summary-stale"
            >
              메모가 수정되어 오래된 요약입니다
            </p>
          )}
          <MarkdownContent source={summary.text} />
        </div>
      )}

      {!summary && !error && !loading && (
        <p className="mt-3 text-sm text-blue-800">
          {disabled
            ? '요약할 내용이 없습니다.'
            : '버튼을 눌러 메모 내용을 AI로 요약해 보세요.'}
        </p>
      )}
    </section>
  )
}
