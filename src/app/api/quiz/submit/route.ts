import { NextRequest } from 'next/server'
import { getPayload } from 'payload'
import configPromise from '@payload-config'

type SubmitBody = {
  level: 'easy' | 'medium' | 'hard'
  guessPercent: number
  answers: Array<{ questionId: string; selectedIndex: number }>
}

export async function POST(req: NextRequest) {
  const payload = await getPayload({ config: configPromise })

  const { user } = await payload.auth({ headers: req.headers })
  if (!user) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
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

  const { level, guessPercent, answers } = body

  if (!['easy', 'medium', 'hard'].includes(level)) {
    return Response.json({ error: 'Invalid level' }, { status: 400 })
  }

  if (
    typeof guessPercent !== 'number' ||
    !Number.isInteger(guessPercent) ||
    guessPercent < 0 ||
    guessPercent > 100
  ) {
    return Response.json({ error: 'Invalid guessPercent' }, { status: 400 })
  }

  if (!Array.isArray(answers) || answers.length === 0) {
    return Response.json({ error: 'No answers provided' }, { status: 400 })
  }

  const countMap = { easy: 10, medium: 15, hard: 20 }
  const expectedCount = countMap[level]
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

  const ids = Array.from(seenIds)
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

  const questionMap = new Map(result.docs.map((q) => [String(q.id), q.correctIndex as number]))

  let correctCount = 0
  for (const a of answers) {
    const correct = questionMap.get(a.questionId)
    if (correct === a.selectedIndex) correctCount++
  }

  const totalQuestions = expectedCount
  const wrongCount = totalQuestions - correctCount
  const scorePercent = Math.round((correctCount / totalQuestions) * 100)

  await payload.create({
    collection: 'attempts',
    data: {
      user: user.id,
      guessPercent,
      level,
      totalQuestions,
      correctCount,
      scorePercent,
    },
    overrideAccess: true,
  })

  return Response.json({ correctCount, wrongCount, totalQuestions, scorePercent })
}
