# Utils - AI Agent 지침서

## 모듈 역할

순수 유틸리티 함수 및 헬퍼 집합. 비즈니스 로직과 독립적인 재사용 가능한 기능을 제공한다.

## 의존성 관계

- `@/types/memo` — Memo 타입

## 유틸리티 목록

| 파일 | 역할 |
|------|------|
| `supabase.ts` | Supabase 클라이언트 (`NEXT_PUBLIC_SUPABASE_*` 환경변수) |
| `memoRepository.ts` | `memos` 테이블 CRUD (Memo ↔ snake_case 행 변환 포함) |
| `migrateLocalMemos.ts` | LocalStorage 메모를 Supabase로 1회 이전 후 원본 삭제 |
| `auth.ts` | Supabase Auth 래퍼 (`authService`: signUp, verifySignupOtp, resendSignupOtp, signIn, signOut). 오류는 `AuthServiceError`(한국어 메시지)로 변환 |
| `theme.ts` | 테마 적용/저장 (`themeUtils`)과 첫 페인트 전 초기화 스크립트 (`THEME_INIT_SCRIPT`, layout의 `<head>`에서 실행) |
| `localStorage.ts` | 이전 대상 LocalStorage 읽기/삭제 (신규 저장 용도로 사용 금지) |
| `formatDate.ts` | ISO 날짜 문자열을 한국어 날짜/시간 표기로 변환 (`formatDate`) |
| `summary.ts` | AI 요약 content 해시 및 오래된 요약 판단 |

## memoRepository.ts 구조

```typescript
const memoRepository = {
  getMemos(): Promise<Memo[]>                       // 전체 조회 (created_at 내림차순)
  addMemo(memo): Promise<void>                      // 추가
  updateMemo(memo): Promise<void>                   // 수정 (요약 컬럼은 건드리지 않음)
  saveSummary(id, summary): Promise<void>           // AI 요약 저장 (updated_at 유지)
  deleteMemo(id): Promise<void>                     // 삭제
  upsertMemos(memos): Promise<void>                 // 일괄 upsert (이전용, 단일 요청)
}
```

실패 시 Supabase 에러를 throw하므로 호출하는 훅에서 try-catch로 처리한다.

## DB 스키마 (`public.memos`)

정의: `supabase/migrations/20261216000000_create_memos.sql`

- `id uuid` PK (클라이언트가 uuid v4 생성), `user_id uuid NOT NULL` (`auth.users` 참조, `on delete cascade`, 기본값 `auth.uid()`이므로 insert 시 생략한다)
- `title`, `content`, `category`, `tags text[]`, `created_at`, `updated_at`
- AI 요약은 `summary_text`, `summary_generated_at`, `summary_source_hash` 3개 컬럼 (`Memo.summary`로 매핑)
- RLS 활성화. 정책은 `authenticated` 전용이며 모두 `(select auth.uid()) = user_id` 조건이다 (select/insert/update/delete). `anon`에는 정책이 없어 접근할 수 없다
- 벌크 upsert(`upsertMemos`)는 `defaultToNull: false`를 유지한다. 그렇지 않으면 누락된 `user_id`가 NULL로 들어가 NOT NULL/RLS에 걸린다
- 가입 메일에는 인증번호(`{{ .Token }}`)가 들어가야 한다. Supabase 대시보드의 "Confirm signup" 템플릿에서 설정 (코드로 변경 불가)
- 스키마 변경은 `supabase/migrations/`에 SQL 파일을 먼저 작성하고 승인 후 적용한다

## migrateLocalMemos.ts 동작

- LocalStorage `memo-app-memos`가 비어있지 않으면 Supabase로 upsert 후 원본을 삭제한다
- uuid가 아닌 id(과거 샘플 데이터 `'1'`~`'6'`)는 새 uuid v4로 교체한다
- upsert 성공 후에만 삭제한다 (실패 시 원본 보존, 다음 로드에서 재시도)

## localStorage.ts 구조

```typescript
const localStorageUtils = {
  getMemos(): Memo[]    // 이전 대상 메모 조회
  clearMemos(): void    // 이전 완료 후 원본 삭제
}
```

검색/카테고리 필터링은 `useMemos`의 `useMemo`에서 처리한다 (유틸에 중복 구현 금지).

## summary.ts 구조

```typescript
const summaryUtils = {
  hashContent(content): string // content 해시 (djb2, 요약 생성 시점 기록용)
  isStale(memo): boolean       // 요약이 있고 content가 바뀐 경우만 true (제목/태그 수정은 무관)
}
```

## Implementation Patterns

### SSR 안전한 브라우저 API 접근

```typescript
export const browserUtil = {
  doSomething: (): ReturnType => {
    // SSR 환경 체크 필수
    if (typeof window === 'undefined') return defaultValue

    try {
      // 브라우저 API 사용
      return window.someApi()
    } catch (error) {
      console.error('Error:', error)
      return defaultValue
    }
  },
}
```

### 새 유틸리티 파일 작성 템플릿

```typescript
// 타입 import
import { SomeType } from '@/types/someType'

// 상수 정의
const STORAGE_KEY = 'app-key'

// 객체 형태로 관련 함수 그룹화
export const utilName = {
  method1: (param: ParamType): ReturnType => {
    // 구현
  },

  method2: (param: ParamType): ReturnType => {
    // 구현
  },
}
```

## Local Golden Rules

### Do's

- 모든 유틸리티는 순수 함수로 작성 (사이드 이펙트 최소화)
- SSR 환경 체크는 함수 최상단에서 수행
- 에러 발생 시 적절한 기본값 반환
- JSON 파싱/직렬화 시 try-catch 필수

### Don'ts

- React 훅 사용 금지 (유틸리티는 훅이 아님)
- 전역 상태 변경 금지
- 직접 DOM 조작 금지 (React에 위임)
- 비동기 함수에서 에러 무시 금지

## LocalStorage 키 관리

현재 사용 중인 키:
- `memo-app-memos` — Supabase 전환 이전의 메모 데이터. 이전 후 삭제되며 신규 기록 금지
- `memo-app-theme` — 테마 설정 (`light` | `dark`). 없으면 OS 설정(`prefers-color-scheme`)을 따른다

새 키 추가 시:
- 접두사 `memo-app-` 사용
- 상수로 정의하여 중앙 관리

## 테스트 고려사항

유틸리티 함수는 단위 테스트하기 용이함:
- 순수 함수는 입력 -> 출력 테스트
- Supabase/LocalStorage 의존 함수는 모킹 필요
