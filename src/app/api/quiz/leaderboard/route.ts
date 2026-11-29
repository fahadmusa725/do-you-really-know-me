import { NextRequest } from 'next/server'
import { getPayload } from 'payload'
import configPromise from '@payload-config'

type LeaderboardItem = {
  rank: number
  name: string
  scorePercent: number
  durationSeconds: number
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const level = searchParams.get('level') || 'easy'

  if (!['easy', 'medium', 'hard'].includes(level)) {
    return Response.json({ error: 'Invalid level' }, { status: 400 })
  }

  const payload = await getPayload({ config: configPromise })

  // Find all attempts for this level. Reads playerName directly from attempt without relying on populating user relation.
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

  // Group by user, keep best attempt per user: highest scorePercent, then lowest durationSeconds
  const bestByUser = new Map<
    string,
    { name: string; scorePercent: number; durationSeconds: number; createdAt: string }
  >()

  for (const doc of attemptsResult.docs) {
    const userRel = doc.user
    if (!userRel) continue

    const userId = typeof userRel === 'object' && userRel !== null ? String(userRel.id) : String(userRel)
    const rawPlayerName = typeof doc.playerName === 'string' && doc.playerName.trim() ? doc.playerName.trim() : 'Player'

    const scorePercent = typeof doc.scorePercent === 'number' ? doc.scorePercent : 0
    const durationSeconds = typeof doc.durationSeconds === 'number' ? doc.durationSeconds : 0
    const createdAt = typeof doc.createdAt === 'string' ? doc.createdAt : ''

    const existing = bestByUser.get(userId)
    if (!existing) {
      bestByUser.set(userId, { name: rawPlayerName, scorePercent, durationSeconds, createdAt })
    } else {
      if (
        scorePercent > existing.scorePercent ||
        (scorePercent === existing.scorePercent && durationSeconds < existing.durationSeconds)
      ) {
        bestByUser.set(userId, { name: rawPlayerName, scorePercent, durationSeconds, createdAt })
      }
    }
  }

  // Convert to array and sort: scorePercent DESC, durationSeconds ASC
  const sorted = Array.from(bestByUser.values()).sort((a, b) => {
    if (b.scorePercent !== a.scorePercent) {
      return b.scorePercent - a.scorePercent
    }
    return a.durationSeconds - b.durationSeconds
  })

  // Take top 50, assign rank, omit all sensitive information (no emails, no userIds, no answers)
  const leaderboard: LeaderboardItem[] = sorted.slice(0, 50).map((item, index) => ({
    rank: index + 1,
    name: item.name,
    scorePercent: item.scorePercent,
    durationSeconds: item.durationSeconds,
  }))

  return Response.json({ leaderboard })
}
