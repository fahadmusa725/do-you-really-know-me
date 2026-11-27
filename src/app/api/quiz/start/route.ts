import { NextRequest } from 'next/server'
import { getPayload } from 'payload'
import configPromise from '@payload-config'

type StartBody = {
  level: 'easy' | 'medium' | 'hard'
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

  // Require auth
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

  const { level } = body
  if (!['easy', 'medium', 'hard'].includes(level)) {
    return Response.json({ error: 'Invalid level' }, { status: 400 })
  }

  const countMap = { easy: 10, medium: 15, hard: 20 }
  const count = countMap[level]

  const result = await payload.find({
    collection: 'questions',
    limit: 100,
    depth: 0,
    overrideAccess: true, // We read internally; we strip correctIndex before responding
  })

  const all = result.docs
  if (all.length < count) {
    return Response.json({ error: 'Not enough questions in database' }, { status: 500 })
  }

  const selected = shuffle([...all]).slice(0, count)

  // Strip correctIndex — never send to client
  const safe = selected.map((q) => ({
    id: q.id,
    question: q.question,
    options: (q.options as Array<{ text: string; id?: string }>).map((o) => o.text),
  }))

  return Response.json({ questions: safe })
}
