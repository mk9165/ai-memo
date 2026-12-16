import type { Metadata } from 'next'
import { THEME_INIT_SCRIPT } from '@/utils/theme'
import './globals.css'

export const metadata: Metadata = {
  title: '메모 앱',
  description: '카테고리 분류, 검색, AI 요약을 지원하는 메모 앱',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ko" data-color-mode="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  )
}
