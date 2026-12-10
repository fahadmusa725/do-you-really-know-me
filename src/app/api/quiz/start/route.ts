import { NextRequest } from 'next/server'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { QUESTION_COUNT } from '@/lib/quizConfig'
import {
  signQuizSession,
  getQuizCookieAttributes,
  VALID_GUESS_CHOICES,
  GuessChoice,
} from '@/lib/quizSession'

type StartBody = {
  guessChoice: GuessChoice
}

function shuffle<T>(arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

export async function POST(req: NextRequest) {
  const payload = await getPayload({ config: configPromise })

  const { user } = await payload.auth({ headers: req.headers })
  if (!user) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  let body: StartBody
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  if (!body || typeof body !== 'object') {
    return Response.json({ error: 'Invalid body' }, { status: 400 })
  }

  const { guessChoice } = body
  if (!VALID_GUESS_CHOICES.includes(guessChoice)) {
    return Response.json({ error: 'Invalid guessChoice' }, { status: 400 })
  }

  const result = await payload.find({
    collection: 'questions',
    pagination: false,
    depth: 0,
    overrideAccess: true,
  })

  const all = result.docs
  if (all.length < QUESTION_COUNT) {
    return Response.json(
      { error: `Not enough questions in database (need ${QUESTION_COUNT}, found ${all.length})` },
      { status: 500 }
    )
  }

  const selected = shuffle([...all]).slice(0, QUESTION_COUNT)

  const safe = selected.map((q) => ({
    id: q.id,
    question: q.question,
    options: (q.options as Array<{ text: string; id?: string }>).map((o) => o.text),
  }))

  const startedAt = Date.now()
  const token = signQuizSession({
    userId: String(user.id),
    startedAt,
    guessChoice,
    questionIds: selected.map((q) => String(q.id)),
  })

  const response = Response.json({ questions: safe })
  response.headers.set('Set-Cookie', `quiz_session=${token}; ${getQuizCookieAttributes(7200)}`)

  return response
}
