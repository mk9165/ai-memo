'use client'

import { useEffect } from 'react'
import {
  Memo,
  MemoSummary,
  MEMO_CATEGORIES,
  DELETE_CONFIRM_MESSAGE,
} from '@/types/memo'
import { useMemoSummary } from '@/hooks/useMemoSummary'
import { formatDate } from '@/utils/formatDate'
import { summaryUtils } from '@/utils/summary'
import CloseIcon from './CloseIcon'
import MarkdownContent from './MarkdownContent'
import MemoSummaryPanel from './MemoSummaryPanel'

interface MemoViewerProps {
  memo: Memo | null
  onClose: () => void
  onEdit: (memo: Memo) => void
  onDelete: (id: string) => void
  onSaveSummary: (id: string, summary: MemoSummary) => void
}

export default function MemoViewer({
  memo,
  onClose,
  onEdit,
  onDelete,
  onSaveSummary,
}: MemoViewerProps) {
  const isOpen = memo !== null
  const {
    loading: summaryLoading,
    error: summaryError,
    summarize,
  } = useMemoSummary(memo, onSaveSummary)

  // ESC 키로 닫기
  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!memo) return null

  const handleDelete = () => {
    if (window.confirm(DELETE_CONFIRM_MESSAGE)) {
      onDelete(memo.id)
      onClose()
    }
  }

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
      onClick={onClose}
      data-testid="memo-viewer-backdrop"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="메모 상세 보기"
        className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col"
        onClick={e => e.stopPropagation()}
        data-testid="memo-viewer"
      >
        {/* 헤더 */}
        <div className="flex justify-between items-start gap-4 p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex-1 min-w-0">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2 break-words">
              {memo.title}
            </h2>
            <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
              <span className="px-2 py-1 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 font-medium">
                {MEMO_CATEGORIES[
                  memo.category as keyof typeof MEMO_CATEGORIES
                ] || memo.category}
              </span>
              <span>수정: {formatDate(memo.updatedAt)}</span>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="닫기"
            className="p-2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            data-testid="memo-viewer-close-btn"
          >
            <CloseIcon />
          </button>
        </div>

        {/* 본문 */}
        <div className="p-6 overflow-y-auto">
          <MemoSummaryPanel
            summary={memo.summary}
            isStale={summaryUtils.isStale(memo)}
            loading={summaryLoading}
            error={summaryError}
            disabled={!memo.content.trim()}
            onSummarize={summarize}
          />
          <MarkdownContent source={memo.content} />
          {memo.tags.length > 0 && (
            <div className="flex gap-2 flex-wrap mt-4">
              {memo.tags.map(tag => (
                <span
                  key={tag}
                  className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 text-xs rounded-md"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* 푸터 */}
        <div className="flex justify-end gap-3 p-4 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={handleDelete}
            className="px-4 py-2 text-sm font-medium text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors"
            data-testid="memo-viewer-delete-btn"
          >
            삭제
          </button>
          <button
            onClick={() => onEdit(memo)}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
            data-testid="memo-viewer-edit-btn"
          >
            편집
          </button>
        </div>
      </div>
    </div>
  )
}
