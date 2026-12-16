# App Router - AI Agent 지침서

## 모듈 역할

Next.js 16 App Router 기반 페이지 및 레이아웃 정의. 현재 단일 페이지(`/`) 구조이며, 클라이언트 사이드 렌더링을 사용한다. AI 요약용 Route Handler(`/api/summarize`)를 함께 제공한다.

## 의존성 관계

- `@/components/*` — UI 컴포넌트 import
- `@/hooks/useMemos` — 메모 상태 관리 훅
- `@/types/memo` — 메모 타입 정의
- `api/*` Route Handler는 서버 전용이므로 `@/utils/localStorage`, `@/utils/memoRepository`, `@/utils/supabase`, `@/utils/summary` 등 클라이언트용 모듈을 import하지 않는다

## Tech Stack & Constraints

- Next.js App Router (pages 디렉토리 아님)
- 현재 모든 페이지는 `'use client'` 클라이언트 컴포넌트
- SSR/SSG 미사용 (데이터를 클라이언트에서 Supabase로 직접 조회하고, LocalStorage 이전 로직이 브라우저에 의존하므로)

## 파일 구조

```
app/
├── api/
│   ├── _lib/
│   │   └── gemini.ts   # Gemini 호출 공통 모듈 (generateText, jsonError). 서버 전용, 라우트 아님(_ 접두사)
│   ├── summarize/
│   │   └── route.ts    # POST: 메모 내용을 Gemini로 요약 (서버 전용)
│   └── suggest-tags/
│       └── route.ts    # POST: 메모 내용으로 태그 3~5개 추천 (서버 전용, 결과는 저장하지 않음)
├── favicon.ico     # 파비콘
├── globals.css     # 전역 스타일 (Tailwind)
├── layout.tsx      # 루트 레이아웃
└── page.tsx        # 메인 페이지 (/)
```

## Implementation Patterns

### 새 페이지 추가 시

```tsx
'use client'

import { useMemos } from '@/hooks/useMemos'
// 필요한 컴포넌트 import

export default function NewPage() {
  const { memos, loading } = useMemos()

  if (loading) return <div>Loading...</div>

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 콘텐츠 */}
    </div>
  )
}
```

### Route Handler 추가 시

```ts
// app/api/example/route.ts (서버 전용: 'use client' 금지)
export async function POST(request: Request) {
  const apiKey = process.env.SOME_API_KEY // NEXT_PUBLIC_ 접두사 금지
  if (!apiKey) return Response.json({ error: '설정 오류' }, { status: 500 })

  let body: { value?: unknown }
  try {
    body = (await request.json()) as { value?: unknown }
  } catch {
    return Response.json({ error: '잘못된 요청입니다.' }, { status: 400 })
  }

  // 입력 검증 -> 외부 API 호출(타임아웃 설정) -> 일반화된 오류 메시지 반환
  return Response.json({ ok: true })
}
```

- Gemini 호출은 `api/_lib/gemini.ts`의 `generateText`를 사용한다 (키/모델/타임아웃을 한 곳에서 관리). 새 AI 라우트에서 `fetch`를 중복 작성하지 않는다
- 모델 응답은 신뢰하지 않는다: JSON이면 파싱 실패를 처리하고, 길이/중복/개수를 서버에서 정제해 내려준다
- 외부 API 키, 원본 오류 응답은 로그/응답에 노출하지 않는다 (상태 코드만 기록)
- 사용자 입력은 길이/타입을 검증하고, 외부 호출에는 타임아웃을 둔다

### 레이아웃 수정 시

- `layout.tsx`에서 전역 HTML 구조 정의
- `globals.css`에서 Tailwind 기본 설정 및 커스텀 스타일

## Local Golden Rules

### Do's

- 새 페이지 생성 시 폴더 기반 라우팅 사용 (예: `app/settings/page.tsx`)
- 메타데이터는 `layout.tsx` 또는 개별 페이지에서 `metadata` export로 정의
- 로딩 상태 UI 항상 제공

### Don'ts

- Server Components에서 LocalStorage 접근 시도 금지
- `pages/` 디렉토리 사용 금지 (App Router 전용)
- `getServerSideProps`, `getStaticProps` 사용 금지 (레거시 패턴)

## 자주 발생하는 실수

1. `'use client'` 누락으로 인한 hydration 에러
2. useState 초기값에서 LocalStorage 직접 접근 (SSR 에러 유발)
3. 서버 컴포넌트에서 브라우저 API 호출
