export type Theme = 'light' | 'dark'

export const THEME_STORAGE_KEY = 'memo-app-theme'

/** layout.tsx의 <head>에서 첫 페인트 전에 실행되는 초기화 스크립트 (깜빡임 방지) */
export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('${THEME_STORAGE_KEY}');if(t!=='light'&&t!=='dark'){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}var d=document.documentElement;d.classList.toggle('dark',t==='dark');d.setAttribute('data-color-mode',t)}catch(e){}})()`

export const themeUtils = {
  // 현재 <html>에 적용된 테마
  getCurrent: (): Theme => {
    if (typeof window === 'undefined') return 'light'
    return document.documentElement.classList.contains('dark')
      ? 'dark'
      : 'light'
  },

  // 테마 적용 및 저장
  apply: (theme: Theme): void => {
    if (typeof window === 'undefined') return

    const root = document.documentElement
    root.classList.toggle('dark', theme === 'dark')
    // @uiw 마크다운 컴포넌트가 이 속성으로 색상 모드를 결정한다
    root.setAttribute('data-color-mode', theme)

    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme)
    } catch (error) {
      console.error('Error saving theme to localStorage:', error)
    }
  },
}
