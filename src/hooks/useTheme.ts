'use client'

import { useState, useEffect, useCallback } from 'react'
import { Theme, themeUtils } from '@/utils/theme'

export const useTheme = () => {
  // SSR 결과와 일치하도록 'light'로 시작하고, 마운트 후 실제 적용된 테마와 동기화
  const [theme, setTheme] = useState<Theme>('light')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setTheme(themeUtils.getCurrent())
    setMounted(true)
  }, [])

  const toggleTheme = useCallback(() => {
    const next: Theme = themeUtils.getCurrent() === 'dark' ? 'light' : 'dark'
    themeUtils.apply(next)
    setTheme(next)
  }, [])

  return { theme, mounted, toggleTheme }
}
