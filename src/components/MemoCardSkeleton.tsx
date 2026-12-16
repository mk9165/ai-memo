'use client'

// MemoItem과 같은 레이아웃의 로딩 플레이스홀더 (레이아웃 이동 방지)
export default function MemoCardSkeleton() {
  return (
    <div
      className="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 p-6 animate-pulse"
      data-testid="memo-card-skeleton"
      aria-hidden="true"
    >
      {/* 헤더: 제목 + 카테고리/날짜 */}
      <div className="mb-3">
        <div className="h-6 w-3/4 bg-gray-200 dark:bg-gray-700 rounded mb-3" />
        <div className="flex items-center gap-2">
          <div className="h-6 w-12 bg-gray-200 dark:bg-gray-700 rounded-full" />
          <div className="h-4 w-32 bg-gray-200 dark:bg-gray-700 rounded" />
        </div>
      </div>

      {/* 내용 */}
      <div className="mb-4 h-28 space-y-2">
        <div className="h-4 w-full bg-gray-200 dark:bg-gray-700 rounded" />
        <div className="h-4 w-11/12 bg-gray-200 dark:bg-gray-700 rounded" />
        <div className="h-4 w-2/3 bg-gray-200 dark:bg-gray-700 rounded" />
      </div>

      {/* 태그 */}
      <div className="flex gap-2">
        <div className="h-6 w-14 bg-gray-200 dark:bg-gray-700 rounded-md" />
        <div className="h-6 w-16 bg-gray-200 dark:bg-gray-700 rounded-md" />
        <div className="h-6 w-12 bg-gray-200 dark:bg-gray-700 rounded-md" />
      </div>
    </div>
  )
}
