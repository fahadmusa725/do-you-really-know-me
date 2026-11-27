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

  const { level, guessPercent, answers } = body

  if (!['easy', 'medium', 'hard'].includes(level)) {
    return Response.json({ error: 'Invalid level' }, { status: 400 })
  }

  if (typeof guessPercent !== 'number' || guessPercent < 0 || guessPercent > 100) {
    return Response.json({ error: 'Invalid guessPercent' }, { status: 400 })
  }

  if (!Array.isArray(answers) || answers.length === 0) {
    return Response.json({ error: 'No answers provided' }, { status: 400 })
  }

  const countMap = { easy: 10, medium: 15, hard: 20 }
  const expectedCount = countMap[level]
  if (answers.length !== expectedCount) {
    return Response.json({ error: `Expected ${expectedCount} answers` }, { status: 400 })
  }

  // Validate each answer shape
  for (const a of answers) {
    if (typeof a.questionId !== 'string' || typeof a.selectedIndex !== 'number') {
      return Response.json({ error: 'Invalid answer format' }, { status: 400 })
    }
    if (a.selectedIndex < 0 || a.selectedIndex > 3) {
      return Response.json({ error: 'selectedIndex out of range' }, { status: 400 })
    }
  }

  // Fetch all referenced questions server-side (with correctIndex)
  const ids = answers.map((a) => a.questionId)
  const result = await payload.find({
    collection: 'questions',
    where: { id: { in: ids } },
    limit: expectedCount,
    depth: 0,
    overrideAccess: true,
  })

  if (result.docs.length !== expectedCount) {
    return Response.json({ error: 'Some question IDs are invalid' }, { status: 400 })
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

  // Save attempt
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
