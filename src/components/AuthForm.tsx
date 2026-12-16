'use client'

import { useState, useEffect, useCallback } from 'react'
import { authService, AuthServiceError } from '@/utils/auth'

type AuthMode = 'login' | 'signup' | 'verify'

const MIN_PASSWORD_LENGTH = 8
const OTP_LENGTH = 6
const RESEND_COOLDOWN_SECONDS = 60

const inputClass =
  'w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors'
const labelClass =
  'block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'

export default function AuthForm() {
  const [mode, setMode] = useState<AuthMode>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [passwordConfirm, setPasswordConfirm] = useState('')
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [cooldown, setCooldown] = useState(0)

  useEffect(() => {
    if (cooldown <= 0) return
    const timer = setTimeout(() => setCooldown(prev => prev - 1), 1000)
    return () => clearTimeout(timer)
  }, [cooldown])

  const switchMode = useCallback((next: AuthMode) => {
    setMode(next)
    setError(null)
    setNotice(null)
    setPassword('')
    setPasswordConfirm('')
    setCode('')
  }, [])

  const goToVerify = useCallback((message: string) => {
    setMode('verify')
    setCode('')
    setError(null)
    setNotice(message)
    setCooldown(RESEND_COOLDOWN_SECONDS)
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setNotice(null)

    const trimmedEmail = email.trim()

    if (mode === 'signup') {
      if (password.length < MIN_PASSWORD_LENGTH) {
        setError(`비밀번호는 ${MIN_PASSWORD_LENGTH}자 이상이어야 합니다.`)
        return
      }
      if (password !== passwordConfirm) {
        setError('비밀번호가 일치하지 않습니다.')
        return
      }
    }

    setSubmitting(true)
    try {
      if (mode === 'login') {
        await authService.signIn(trimmedEmail, password)
      } else if (mode === 'signup') {
        await authService.signUp(trimmedEmail, password)
        goToVerify(`${trimmedEmail}로 인증번호를 보냈습니다.`)
      } else {
        await authService.verifySignupOtp(trimmedEmail, code.trim())
      }
    } catch (e) {
      if (e instanceof AuthServiceError) {
        // 이메일 인증이 끝나지 않은 계정은 인증번호 입력 단계로 안내
        if (mode === 'login' && e.code === 'email_not_confirmed') {
          try {
            await authService.resendSignupOtp(trimmedEmail)
            goToVerify('이메일 인증이 필요합니다. 인증번호를 다시 보냈습니다.')
          } catch (resendError) {
            setError(
              resendError instanceof AuthServiceError
                ? resendError.message
                : e.message
            )
          }
        } else {
          setError(e.message)
        }
      } else {
        console.error('Auth error:', e)
        setError('요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  const handleResend = async () => {
    setError(null)
    setNotice(null)
    setSubmitting(true)
    try {
      await authService.resendSignupOtp(email.trim())
      setNotice('인증번호를 다시 보냈습니다.')
      setCooldown(RESEND_COOLDOWN_SECONDS)
    } catch (e) {
      setError(
        e instanceof AuthServiceError
          ? e.message
          : '인증번호를 다시 보내지 못했습니다.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  const title =
    mode === 'login' ? '로그인' : mode === 'signup' ? '회원가입' : '이메일 인증'
  const submitLabel =
    mode === 'login'
      ? '로그인'
      : mode === 'signup'
        ? '인증번호 받기'
        : '인증하기'

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 p-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-1">
          📝 메모 앱
        </h1>
        <h2
          className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-6"
          data-testid="auth-title"
        >
          {title}
        </h2>

        {error && (
          <div
            role="alert"
            data-testid="auth-error"
            className="mb-4 rounded-lg border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 px-4 py-3 text-sm text-red-700 dark:text-red-300"
          >
            {error}
          </div>
        )}
        {notice && (
          <div
            role="status"
            data-testid="auth-notice"
            className="mb-4 rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-900/20 px-4 py-3 text-sm text-blue-700 dark:text-blue-300"
          >
            {notice}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="auth-email" className={labelClass}>
              이메일
            </label>
            <input
              id="auth-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              disabled={mode === 'verify'}
              className={`${inputClass} disabled:opacity-60`}
              placeholder="you@example.com"
            />
          </div>

          {mode !== 'verify' && (
            <div>
              <label htmlFor="auth-password" className={labelClass}>
                비밀번호
              </label>
              <input
                id="auth-password"
                type="password"
                required
                autoComplete={
                  mode === 'login' ? 'current-password' : 'new-password'
                }
                value={password}
                onChange={e => setPassword(e.target.value)}
                className={inputClass}
                placeholder={
                  mode === 'signup'
                    ? `${MIN_PASSWORD_LENGTH}자 이상`
                    : '비밀번호'
                }
              />
            </div>
          )}

          {mode === 'signup' && (
            <div>
              <label htmlFor="auth-password-confirm" className={labelClass}>
                비밀번호 확인
              </label>
              <input
                id="auth-password-confirm"
                type="password"
                required
                autoComplete="new-password"
                value={passwordConfirm}
                onChange={e => setPasswordConfirm(e.target.value)}
                className={inputClass}
              />
            </div>
          )}

          {mode === 'verify' && (
            <div>
              <label htmlFor="auth-code" className={labelClass}>
                인증번호 ({OTP_LENGTH}자리)
              </label>
              <input
                id="auth-code"
                type="text"
                inputMode="numeric"
                required
                autoComplete="one-time-code"
                maxLength={OTP_LENGTH}
                value={code}
                onChange={e => setCode(e.target.value.replace(/\D/g, ''))}
                className={`${inputClass} tracking-widest text-center text-lg`}
                placeholder="000000"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={
              submitting || (mode === 'verify' && code.length !== OTP_LENGTH)
            }
            data-testid="auth-submit-btn"
            className="w-full px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {submitting ? '처리 중...' : submitLabel}
          </button>
        </form>

        <div className="mt-6 text-sm text-center text-gray-600 dark:text-gray-400 space-y-2">
          {mode === 'verify' && (
            <div>
              <button
                type="button"
                onClick={handleResend}
                disabled={submitting || cooldown > 0}
                className="text-blue-600 dark:text-blue-400 hover:underline disabled:opacity-50 disabled:no-underline"
              >
                {cooldown > 0
                  ? `인증번호 다시 받기 (${cooldown}초)`
                  : '인증번호 다시 받기'}
              </button>
            </div>
          )}
          {mode === 'login' ? (
            <button
              type="button"
              onClick={() => switchMode('signup')}
              className="text-blue-600 dark:text-blue-400 hover:underline"
            >
              계정이 없으신가요? 회원가입
            </button>
          ) : (
            <button
              type="button"
              onClick={() => switchMode('login')}
              className="text-blue-600 dark:text-blue-400 hover:underline"
            >
              이미 계정이 있으신가요? 로그인
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
