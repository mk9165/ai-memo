import { supabase } from '@/utils/supabase'

/** 사용자에게 보여줄 한국어 인증 오류 */
export class AuthServiceError extends Error {
  code?: string

  constructor(message: string, code?: string) {
    super(message)
    this.name = 'AuthServiceError'
    this.code = code
  }
}

const AUTH_ERROR_MESSAGES: Record<string, string> = {
  invalid_credentials: '이메일 또는 비밀번호가 올바르지 않습니다.',
  email_not_confirmed: '이메일 인증이 완료되지 않았습니다.',
  user_already_exists: '이미 가입된 이메일입니다.',
  email_exists: '이미 가입된 이메일입니다.',
  weak_password: '비밀번호가 너무 약합니다. 더 길고 복잡하게 설정해 주세요.',
  otp_expired: '인증번호가 만료되었거나 올바르지 않습니다.',
  over_email_send_rate_limit:
    '인증 메일을 너무 자주 요청했습니다. 잠시 후 다시 시도해 주세요.',
  over_request_rate_limit: '요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.',
  validation_failed: '입력한 값이 올바르지 않습니다.',
}

const toAuthError = (error: { code?: string; message: string }) =>
  new AuthServiceError(
    (error.code && AUTH_ERROR_MESSAGES[error.code]) ||
      '요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.',
    error.code
  )

export const authService = {
  // 회원가입: 이메일로 인증번호(OTP)가 발송된다
  signUp: async (email: string, password: string): Promise<void> => {
    const { data, error } = await supabase.auth.signUp({ email, password })
    if (error) throw toAuthError(error)

    // 이미 확인된 계정으로 가입하면 오류 없이 identities가 비어 돌아온다
    if (data.user && data.user.identities?.length === 0) {
      throw new AuthServiceError(
        AUTH_ERROR_MESSAGES.user_already_exists,
        'user_already_exists'
      )
    }
  },

  // 회원가입 인증번호 확인 (성공 시 세션이 만들어져 로그인된다)
  verifySignupOtp: async (email: string, token: string): Promise<void> => {
    const { error } = await supabase.auth.verifyOtp({
      email,
      token,
      type: 'signup',
    })
    if (error) throw toAuthError(error)
  },

  // 인증번호 재전송
  resendSignupOtp: async (email: string): Promise<void> => {
    const { error } = await supabase.auth.resend({ type: 'signup', email })
    if (error) throw toAuthError(error)
  },

  signIn: async (email: string, password: string): Promise<void> => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    if (error) throw toAuthError(error)
  },

  // 이 기기에서 로그아웃 (서버 호출 실패와 무관하게 로컬 세션을 종료)
  signOut: async (): Promise<void> => {
    const { error } = await supabase.auth.signOut({ scope: 'local' })
    if (error) throw toAuthError(error)
  },
}
