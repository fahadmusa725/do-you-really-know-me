import crypto from 'crypto'

export const VALID_GUESS_CHOICES = ['little', 'pretty_well', 'almost_everything', 'inside_out'] as const
export type GuessChoice = (typeof VALID_GUESS_CHOICES)[number]

const SECRET = process.env.PAYLOAD_SECRET || 'default-fallback-quiz-secret-key-32chars'

export function signQuizSession(data: { userId: string; startedAt: number; level: string; guessChoice: GuessChoice }): string {
  const payloadStr = JSON.stringify(data)
  const b64 = Buffer.from(payloadStr).toString('base64url')
  const sig = crypto.createHmac('sha256', SECRET).update(b64).digest('base64url')
  return `${b64}.${sig}`
}

export function verifyQuizSession(token: string): { userId: string; startedAt: number; level: string; guessChoice: GuessChoice } | null {
  if (!token || typeof token !== 'string') return null
  const parts = token.split('.')
  if (parts.length !== 2) return null
  const [b64, sig] = parts
  const expectedSig = crypto.createHmac('sha256', SECRET).update(b64).digest('base64url')
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))) {
    return null
  }
  try {
    const json = Buffer.from(b64, 'base64url').toString('utf8')
    const data = JSON.parse(json)
    if (
      typeof data.userId !== 'string' ||
      typeof data.startedAt !== 'number' ||
      typeof data.level !== 'string' ||
      !VALID_GUESS_CHOICES.includes(data.guessChoice)
    ) {
      return null
    }
    return data
  } catch {
    return null
  }
}
