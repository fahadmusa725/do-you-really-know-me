import { NextRequest } from 'next/server'
import { getPayload } from 'payload'
import configPromise from '@payload-config'

type LeaderboardItem = {
  rank: number
  name: string
  scorePercent: number
  durationSeconds: number
  isMe: boolean
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const level = searchParams.get('level') || 'easy'

  if (!['easy', 'medium', 'hard'].includes(level)) {
    return Response.json({ error: 'Invalid level' }, { status: 400 })
  }

  const payload = await getPayload({ config: configPromise })
  const { user } = await payload.auth({ headers: req.headers })
  const currentUserId = user ? String(user.id) : null

  const attemptsResult = await payload.find({
    collection: 'attempts',
    where: {
      level: { equals: level },
    },
    limit: 500,
    depth: 0,
    sort: '-scorePercent',
    overrideAccess: true,
  })

  const bestByUser = new Map<
    string,
    { userId: string; name: string; scorePercent: number; durationSeconds: number }
  >()

  for (const doc of attemptsResult.docs) {
    const userRel = doc.user
    if (!userRel) continue

    const userId = typeof userRel === 'object' && userRel !== null ? String(userRel.id) : String(userRel)
    const rawPlayerName =
      typeof doc.playerName === 'string' && doc.playerName.trim() ? doc.playerName.trim() : 'Player'

    const scorePercent = typeof doc.scorePercent === 'number' ? doc.scorePercent : 0
    const durationSeconds = typeof doc.durationSeconds === 'number' ? doc.durationSeconds : 0

    const existing = bestByUser.get(userId)
    if (
      !existing ||
      scorePercent > existing.scorePercent ||
      (scorePercent === existing.scorePercent && durationSeconds < existing.durationSeconds)
    ) {
      bestByUser.set(userId, { userId, name: rawPlayerName, scorePercent, durationSeconds })
    }
  }

  const sorted = Array.from(bestByUser.values()).sort((a, b) => {
    if (b.scorePercent !== a.scorePercent) {
      return b.scorePercent - a.scorePercent
    }
    return a.durationSeconds - b.durationSeconds
  })

  const leaderboard: LeaderboardItem[] = sorted.slice(0, 50).map((item, index) => ({
    rank: index + 1,
    name: item.name,
    scorePercent: item.scorePercent,
    durationSeconds: item.durationSeconds,
    isMe: currentUserId !== null && item.userId === currentUserId,
  }))

  const headers = new Headers({
    'Content-Type': 'application/json',
    Vary: 'Cookie',
    'Cache-Control': currentUserId
      ? 'private, no-store'
      : 'public, s-maxage=30, stale-while-revalidate=60',
  })

  return new Response(JSON.stringify({ leaderboard }), { status: 200, headers })
}
