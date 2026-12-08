import { NextRequest } from 'next/server'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import {
  verifyQuizSession,
  getQuizCookieAttributes,
  GuessChoice,
  VALID_GUESS_CHOICES,
} from '@/lib/quizSession'

type SubmitBody = {
  level: 'easy' | 'medium' | 'hard'
  guessChoice: GuessChoice
  answers: Array<{ questionId: string; selectedIndex: number }>
}

export async function POST(req: NextRequest) {
  const payload = await getPayload({ config: configPromise })

  const { user } = await payload.auth({ headers: req.headers })
  if (!user) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const sessionToken = req.cookies.get('quiz_session')?.value
  const session = verifyQuizSession(sessionToken)

  if (!session) {
    return Response.json({ error: 'No active quiz session found or session expired. Please restart the quiz.' }, { status: 400 })
  }

  if (session.userId !== String(user.id)) {
    return Response.json({ error: 'Session user mismatch' }, { status: 403 })
  }

  let body: SubmitBody
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  if (!body || typeof body !== 'object') {
    return Response.json({ error: 'Invalid body' }, { status: 400 })
  }

  const { level, guessChoice, answers } = body

  if (!['easy', 'medium', 'hard'].includes(level)) {
    return Response.json({ error: 'Invalid level' }, { status: 400 })
  }

  if (level !== session.level) {
    return Response.json({ error: 'Level does not match started session' }, { status: 400 })
  }

  if (!VALID_GUESS_CHOICES.includes(guessChoice)) {
    return Response.json({ error: 'Invalid guessChoice' }, { status: 400 })
  }

  if (guessChoice !== session.guessChoice) {
    return Response.json({ error: 'Self-rating does not match started session' }, { status: 400 })
  }

  const now = Date.now()
  const durationSeconds = Math.max(1, Math.round((now - session.startedAt) / 1000))

  const countMap = { easy: 10, medium: 15, hard: 20 }
  const expectedCount = countMap[level]

  // Reject impossibly fast completion (< 300ms per question)
  if (durationSeconds < expectedCount * 0.3) {
    return Response.json({ error: 'Quiz completed impossibly fast' }, { status: 400 })
  }

  if (!Array.isArray(answers) || answers.length === 0) {
    return Response.json({ error: 'No answers provided' }, { status: 400 })
  }

  if (answers.length !== expectedCount) {
    return Response.json({ error: `Expected exactly ${expectedCount} answers for ${level} level` }, { status: 400 })
  }

  const seenIds = new Set<string>()
  for (const a of answers) {
    if (!a || typeof a !== 'object') {
      return Response.json({ error: 'Invalid answer item' }, { status: 400 })
    }
    if (typeof a.questionId !== 'string' || !a.questionId.trim()) {
      return Response.json({ error: 'Invalid questionId' }, { status: 400 })
    }
    if (seenIds.has(a.questionId)) {
      return Response.json({ error: 'Duplicate questionId in answers' }, { status: 400 })
    }
    seenIds.add(a.questionId)

    if (
      typeof a.selectedIndex !== 'number' ||
      !Number.isInteger(a.selectedIndex) ||
      a.selectedIndex < 0 ||
      a.selectedIndex > 3
    ) {
      return Response.json({ error: 'selectedIndex out of range (must be integer 0 to 3)' }, { status: 400 })
    }
  }

  const ids = Array.from(seenIds).sort()
  if (
    ids.length !== session.questionIds.length ||
    !ids.every((id, idx) => id === session.questionIds[idx])
  ) {
    return Response.json({ error: 'Submitted questions do not match the started session' }, { status: 400 })
  }

  // Single-use session check
  const existingAttempt = await payload.find({
    collection: 'attempts',
    where: { sessionId: { equals: session.sid } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  if (existingAttempt.docs.length > 0) {
    return Response.json({ error: 'This quiz session has already been submitted' }, { status: 409 })
  }
  const result = await payload.find({
    collection: 'questions',
    where: { id: { in: ids } },
    limit: expectedCount,
    depth: 0,
    overrideAccess: true,
  })

  if (result.docs.length !== expectedCount) {
    return Response.json({ error: 'Some question IDs are invalid or not found' }, { status: 400 })
  }

  if (result.docs.some((doc) => doc.difficulty !== level)) {
    return Response.json({ error: 'Submitted questions do not match the session difficulty' }, { status: 400 })
  }

  // Map questionId -> correctIndex secretly on server
  const correctMap = new Map<string, number>()
  for (const doc of result.docs) {
    correctMap.set(String(doc.id), doc.correctIndex)
  }

  let correctCount = 0
  for (const a of answers) {
    const correct = correctMap.get(a.questionId)
    if (correct === a.selectedIndex) {
      correctCount++
    }
  }

  const wrongCount = expectedCount - correctCount
  const scorePercent = Math.round((correctCount / expectedCount) * 100)

  // Fetch fresh user record so playerName reflects any recent PATCH /api/users/{id}
  const freshUser = await payload.findByID({
    collection: 'users',
    id: user.id,
    depth: 0,
    overrideAccess: true,
  })
  const playerName =
    typeof freshUser?.name === 'string' && freshUser.name.trim()
      ? freshUser.name.trim()
      : 'Player'

  // Record attempt in database (handle concurrent duplicate sessionId as 409)
  try {
    await payload.create({
      collection: 'attempts',
      data: {
        user: user.id,
        playerName,
        sessionId: session.sid,
        guessChoice,
        level,
        totalQuestions: expectedCount,
        correctCount,
        scorePercent,
        durationSeconds,
      },
      overrideAccess: true,
    })
  } catch (err: unknown) {
    const code = (err as { code?: number })?.code
    if (code === 11000 || (err instanceof Error && err.message.includes('duplicate'))) {
      return Response.json({ error: 'This quiz session has already been submitted' }, { status: 409 })
    }
    throw err
  }

  // Invalidate session cookie by clearing it in response
  const clearCookieHeader = `quiz_session=; ${getQuizCookieAttributes(0)}`

  return new Response(
    JSON.stringify({
      correctCount,
      wrongCount,
      totalQuestions: expectedCount,
      scorePercent,
      durationSeconds,
      playerName,
    }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Set-Cookie': clearCookieHeader,
      },
    }
  )
}
