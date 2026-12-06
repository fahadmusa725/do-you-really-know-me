import crypto from 'crypto'

export const VALID_GUESS_CHOICES = ['little', 'pretty_well', 'almost_everything', 'inside_out'] as const
export type GuessChoice = (typeof VALID_GUESS_CHOICES)[number]

const TWO_HOURS_MS = 2 * 60 * 60 * 1000

export type QuizSessionPayload = {
  sid: string
  userId: string
  startedAt: number
  exp: number
  level: 'easy' | 'medium' | 'hard'
  guessChoice: GuessChoice
  questionIds: string[]
}

function getSecret(): string {
  const secret = process.env.PAYLOAD_SECRET
  if (!secret || secret.length < 32) {
    throw new Error('PAYLOAD_SECRET must be set and at least 32 characters long')
  }
  return secret
}

export function getQuizCookieAttributes(maxAgeSeconds: number): string {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : ''
  return `Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAgeSeconds}${secure}`
}

export function signQuizSession(
  data: Omit<QuizSessionPayload, 'sid' | 'exp'>
): string {
  const secret = getSecret()
  const payload: QuizSessionPayload = {
    ...data,
    sid: crypto.randomUUID(),
    exp: data.startedAt + TWO_HOURS_MS,
    questionIds: [...data.questionIds].sort(),
  }
  const b64 = Buffer.from(JSON.stringify(payload)).toString('base64url')
  const sig = crypto.createHmac('sha256', secret).update(b64).digest('base64url')
  return `${b64}.${sig}`
}

export function verifyQuizSession(token: string | undefined): QuizSessionPayload | null {
  if (!token || typeof token !== 'string') return null
  const parts = token.split('.')
  if (parts.length !== 2) return null
  const [b64, sig] = parts

  try {
    const secret = getSecret()
    const expectedSig = crypto.createHmac('sha256', secret).update(b64).digest('base64url')
    const sigBuf = Buffer.from(sig)
    const expectedBuf = Buffer.from(expectedSig)

    if (sigBuf.length !== expectedBuf.length) {
      return null
    }
    if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) {
      return null
    }

    const json = Buffer.from(b64, 'base64url').toString('utf8')
    const data = JSON.parse(json)

    if (
      !data ||
      typeof data !== 'object' ||
      typeof data.sid !== 'string' ||
      !data.sid ||
      typeof data.userId !== 'string' ||
      typeof data.startedAt !== 'number' ||
      typeof data.exp !== 'number' ||
      !['easy', 'medium', 'hard'].includes(data.level) ||
      !VALID_GUESS_CHOICES.includes(data.guessChoice) ||
      !Array.isArray(data.questionIds) ||
      !data.questionIds.every((id: unknown) => typeof id === 'string')
    ) {
      return null
    }

    const now = Date.now()
    if (now - data.startedAt > TWO_HOURS_MS || now > data.exp) {
      return null
    }

    return data as QuizSessionPayload
  } catch {
    return null
  }
}
