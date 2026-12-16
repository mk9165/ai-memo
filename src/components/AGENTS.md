# Components - AI Agent 지침서

## 모듈 역할

재사용 가능한 React UI 컴포넌트 집합. 메모 앱의 모든 시각적 요소를 담당한다.

## 의존성 관계

- `@/types/memo` — Memo, MemoFormData, MemoSummary 타입
- React hooks — useState, useEffect, useCallback

## 컴포넌트 목록

| 파일 | 역할 |
|------|------|
| `MemoForm.tsx` | 메모 생성/편집 모달 폼 (AI 태그 추천 포함, 추천 결과는 폼을 열 때마다 초기화) |
| `MemoItem.tsx` | 개별 메모 카드 렌더링 (내용은 마크다운 렌더링, 높이 제한) |
| `MemoList.tsx` | 메모 목록 및 필터/검색 UI (로딩 시 스켈레톤 카드 표시) |
| `MemoCardSkeleton.tsx` | 메모 카드 로딩 스켈레톤 (MemoItem과 동일 레이아웃) |
| `MemoViewer.tsx` | 메모 상세 보기 모달 (ESC/배경 클릭으로 닫기, 편집/삭제, AI 요약 패널 포함, `onSaveSummary` prop) |
| `TagSuggestions.tsx` | AI 태그 추천 UI (추천 버튼, 오류 문구, 추천 칩). `MemoForm`의 태그 영역에서 사용. 추천 칩 클릭 시 `onSelect`로 태그 추가 (버튼은 `type="button"` 필수: 폼 submit 방지) |
| `AuthForm.tsx` | 로그인/회원가입/이메일 인증번호(OTP 6자리) 입력 폼. `authService` 호출, 오류는 한국어 메시지로 표시, 인증번호 재전송(60초 쿨다운) 포함 |
| `ThemeToggle.tsx` | 다크/라이트 모드 전환 버튼 (헤더). `useTheme` 사용, `data-testid="theme-toggle-btn"` |
| `CloseIcon.tsx` | 닫기(X) 아이콘 SVG. 모달/태그 삭제 버튼에서 재사용 (`className`으로 크기 지정) |
| `MemoSummaryPanel.tsx` | AI 요약 표시 패널 (요약 버튼, 로딩/오류/오래된 요약 표시, 불릿은 `MarkdownContent`로 렌더링) |
| `MarkdownEditor.tsx` | 마크다운 편집기 (`@uiw/react-md-editor`, 동적 로드/SSR 비활성화, sanitize 적용). `preloadMarkdownEditor`로 hover/focus 시 사전 로드 |
| `MarkdownContent.tsx` | 마크다운 렌더러 (`react-markdown` + `remark-gfm`, 정적 import, sanitize 적용). 상세 뷰어/카드 미리보기용, `compact` 옵션 |

## Implementation Patterns

### 새 컴포넌트 작성 템플릿

```tsx
'use client'

import { useState } from 'react'

interface ComponentNameProps {
  // props 정의
}

export default function ComponentName({ ...props }: ComponentNameProps) {
  // 상태 및 로직

  return (
    <div className="...">
      {/* JSX */}
    </div>
  )
}
```

### Props 인터페이스 명명

- `{ComponentName}Props` 형식 사용
- 예: `MemoFormProps`, `MemoListProps`

### 이벤트 핸들러 명명

- `handle{Action}` 형식 (예: `handleSubmit`, `handleDelete`)
- 콜백 props는 `on{Action}` 형식 (예: `onClose`, `onSubmit`)

## Styling Guidelines

### Tailwind 클래스 우선순위

1. 레이아웃: `flex`, `grid`, `block`
2. 간격: `p-*`, `m-*`, `gap-*`
3. 크기: `w-*`, `h-*`, `max-w-*`
4. 색상: `bg-*`, `text-*`, `border-*`
5. 효과: `shadow-*`, `rounded-*`, `transition-*`

### 반응형 디자인

- 모바일 우선: 기본 스타일 -> `sm:` -> `md:` -> `lg:` -> `xl:`
- 공통 브레이크포인트: `sm:640px`, `md:768px`, `lg:1024px`

### 다크 모드

- `<html class="dark">`로 전환하며, Tailwind `dark:` 변형을 사용한다 (`globals.css`의 `@custom-variant dark`)
- 색상 클래스를 추가할 때는 `dark:` 짝을 함께 쓴다 (예: `bg-white dark:bg-gray-800`, `text-gray-900 dark:text-gray-100`, `border-gray-200 dark:border-gray-700`)
- `input`/`select`에는 배경(`bg-white dark:bg-gray-700`)과 글자색을 명시한다
- 마크다운 컴포넌트(`@uiw`)의 색상 모드는 `<html data-color-mode>`로 결정되므로 컴포넌트에 `data-color-mode`를 직접 지정하지 않는다

### 색상 팔레트 (현재 사용)

- Primary: `blue-600`, `blue-700` (hover)
- Background: `gray-50`, `white`
- Text: `gray-900` (제목), `gray-700` (본문), `gray-500` (보조)
- Border: `gray-200`, `gray-300`
- Category badges: 각 카테고리별 색상 (MemoItem 참조)

## Local Golden Rules

### Do's

- 모든 컴포넌트는 `'use client'` 명시
- Props에 대한 TypeScript 인터페이스 정의 필수
- 접근성: 버튼에 aria-label, 폼에 label 태그 연결
- 아이콘은 SVG inline 또는 heroicons 스타일 사용

### Don'ts

- 컴포넌트 내부에서 직접 Supabase/LocalStorage 접근 금지 (hooks 사용)
- 하드코딩된 문자열 지양 (상수 또는 types에서 import)
- 컴포넌트 파일 500줄 초과 금지 (분리 필요)

## 테스트 고려사항

- Playwright E2E 테스트에서 요소 선택 용이하도록 `data-testid` 속성 추가 권장
- 예: `<button data-testid="submit-memo-btn">`
