'use client'

interface TagSuggestionsProps {
  /** 이미 추가된 태그를 제외한, 화면에 보여줄 추천 태그 */
  suggestions: string[]
  loading: boolean
  error: string | null
  /** 추천 근거가 될 내용이 없으면 버튼 비활성화 */
  disabled: boolean
  hasRequested: boolean
  onSuggest: () => void
  onSelect: (tag: string) => void
}

export default function TagSuggestions({
  suggestions,
  loading,
  error,
  disabled,
  hasRequested,
  onSuggest,
  onSelect,
}: TagSuggestionsProps) {
  const buttonLabel = loading
    ? '추천 중...'
    : error
      ? '다시 시도'
      : hasRequested
        ? '다시 추천'
        : '✨ AI 태그 추천'

  return (
    <div className="mb-3" data-testid="tag-suggestions">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onSuggest}
          disabled={disabled || loading}
          className="px-3 py-1.5 text-xs font-medium text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/60 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          data-testid="tag-suggest-btn"
        >
          {buttonLabel}
        </button>
        {disabled && (
          <span className="text-xs text-gray-500 dark:text-gray-400">
            내용을 입력하면 태그를 추천받을 수 있습니다.
          </span>
        )}
        {suggestions.map(tag => (
          <button
            key={tag}
            type="button"
            onClick={() => onSelect(tag)}
            aria-label={`추천 태그 ${tag} 추가`}
            className="inline-flex items-center gap-1 px-3 py-1 text-sm text-blue-800 dark:text-blue-200 bg-white dark:bg-gray-800 border border-dashed border-blue-300 dark:border-blue-800 rounded-full hover:bg-blue-100 dark:hover:bg-blue-900/60 transition-colors"
            data-testid="tag-suggestion-chip"
          >
            + #{tag}
          </button>
        ))}
      </div>

      {error && (
        <p
          role="alert"
          className="mt-2 text-sm text-red-600 dark:text-red-400"
          data-testid="tag-suggest-error"
        >
          {error}
        </p>
      )}
    </div>
  )
}
