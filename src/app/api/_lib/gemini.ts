// 서버 전용: Route Handler에서만 import한다 (GEMINI_API_KEY를 다룬다).
const DEFAULT_MODEL = 'gemini-3.5-flash-lite'
const GEMINI_ENDPOINT =
  'https://generativelanguage.googleapis.com/v1beta/models'
const REQUEST_TIMEOUT_MS = 30000

export const MAX_CONTENT_LENGTH = 20000

/** GEMINI_API_KEY 미설정 등 서버 설정 문제 */
export class GeminiConfigError extends Error {}

interface GeminiResponse {
  candidates?: { content?: { parts?: { text?: string }[] } }[]
}

interface GenerateTextOptions {
  systemInstruction: string
  prompt: string
  temperature?: number
  maxOutputTokens?: number
  /** 'application/json'이면 JSON 문자열로 응답받는다 */
  responseMimeType?: 'text/plain' | 'application/json'
}

export const jsonError = (message: string, status: number) =>
  Response.json({ error: message }, { status })

// Gemini generateContent를 호출해 응답 텍스트를 돌려준다.
// 실패하면 예외를 던지며, 응답 본문과 키는 로그에 남기지 않는다.
export const generateText = async ({
  systemInstruction,
  prompt,
  temperature = 0.3,
  maxOutputTokens = 1024,
  responseMimeType = 'text/plain',
}: GenerateTextOptions): Promise<string> => {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) throw new GeminiConfigError('GEMINI_API_KEY is not configured')

  const model = process.env.GEMINI_MODEL || DEFAULT_MODEL

  const response = await fetch(`${GEMINI_ENDPOINT}/${model}:generateContent`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemInstruction }] },
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature, maxOutputTokens, responseMimeType },
    }),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  })

  if (!response.ok) {
    throw new Error(`Gemini API error status: ${response.status}`)
  }

  const data = (await response.json()) as GeminiResponse
  const text = data.candidates?.[0]?.content?.parts
    ?.map(part => part.text ?? '')
    .join('')
    .trim()

  if (!text) throw new Error('Gemini API returned an empty response')
  return text
}
