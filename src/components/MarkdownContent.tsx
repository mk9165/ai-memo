'use client'

import ReactMarkdown from 'react-markdown'
import rehypeSanitize from 'rehype-sanitize'
import remarkBreaks from 'remark-breaks'
import remarkGfm from 'remark-gfm'
import '@uiw/react-markdown-preview/markdown.css'

interface MarkdownContentProps {
  source: string
  /** 카드 미리보기용: 제목 크기 축소 */
  compact?: boolean
}

// 읽기 전용 렌더러: 무거운 에디터 번들 없이 정적으로 로드하여
// 카드 골격과 같은 프레임에 내용이 그려지도록 한다.
export default function MarkdownContent({
  source,
  compact = false,
}: MarkdownContentProps) {
  return (
    <div
      data-color-mode="light"
      data-testid="markdown-content"
      className={compact ? 'markdown-compact' : undefined}
    >
      <div className="wmde-markdown wmde-markdown-color bg-transparent! text-sm!">
        <ReactMarkdown
          remarkPlugins={[remarkGfm, remarkBreaks]}
          rehypePlugins={[rehypeSanitize]}
          components={{
            a: ({ href, children }) => (
              <a href={href} target="_blank" rel="noopener noreferrer">
                {children}
              </a>
            ),
          }}
        >
          {source}
        </ReactMarkdown>
      </div>
    </div>
  )
}
