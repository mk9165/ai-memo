'use client'

import dynamic from 'next/dynamic'
import rehypeSanitize from 'rehype-sanitize'
import remarkBreaks from 'remark-breaks'
import '@uiw/react-md-editor/markdown-editor.css'
import '@uiw/react-markdown-preview/markdown.css'

const loadMDEditor = () => import('@uiw/react-md-editor')

/** 폼이 열리기 전(버튼 hover/focus)에 에디터 번들을 미리 로드한다. */
export const preloadMarkdownEditor = () => {
  void loadMDEditor()
}

// 에디터는 브라우저 전용이므로 SSR 비활성화
const MDEditor = dynamic(loadMDEditor, {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-[300px] border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-500 dark:text-gray-400">
      에디터를 불러오는 중...
    </div>
  ),
})

interface MarkdownEditorProps {
  id: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
}

export default function MarkdownEditor({
  id,
  value,
  onChange,
  placeholder,
}: MarkdownEditorProps) {
  return (
    // data-color-mode는 <html>에서 테마에 맞춰 설정한다 (useTheme)
    <div data-testid="markdown-editor">
      <MDEditor
        value={value}
        onChange={val => onChange(val ?? '')}
        height={300}
        textareaProps={{ id, placeholder }}
        previewOptions={{
          rehypePlugins: [[rehypeSanitize]],
          remarkPlugins: [remarkBreaks],
        }}
      />
    </div>
  )
}
