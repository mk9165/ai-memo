import type { Metadata } from 'next'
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
    <html lang="ko">
      <body className="antialiased">{children}</body>
    </html>
  )
}
