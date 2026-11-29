'use client'

import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'

type LeaderboardItem = {
  rank: number
  name: string
  scorePercent: number
  durationSeconds: number
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export default function LeaderboardPage() {
  const [level, setLevel] = useState<'easy' | 'medium' | 'hard'>('easy')
  const [entries, setEntries] = useState<LeaderboardItem[]>([])
  const [loading, setLoading] = useState(true)

  const fetchLeaderboard = useCallback(async (lvl: 'easy' | 'medium' | 'hard') => {
    setLoading(true)
    try {
      const res = await fetch(`/api/quiz/leaderboard?level=${lvl}`)
      if (res.ok) {
        const data = await res.json()
        setEntries(data.leaderboard || [])
      }
    } catch {
      // Failed to load
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchLeaderboard(level)
  }, [level, fetchLeaderboard])

  const top3 = entries.slice(0, 3)
  const rest = entries.slice(3)

  const first = top3.find((e) => e.rank === 1)
  const second = top3.find((e) => e.rank === 2)
  const third = top3.find((e) => e.rank === 3)

  return (
    <main
      style={{
        minHeight: '100vh',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '3rem 1.5rem',
        boxSizing: 'border-box',
        backgroundColor: 'var(--bg)',
        color: 'var(--ink)',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '720px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        {/* Back button above title, centered */}
        <Link
          href="/quiz"
          style={{
            marginBottom: '1.25rem',
            padding: '0.65rem 1.25rem',
            border: '2px solid var(--ink)',
            boxShadow: '3px 3px 0 var(--ink)',
            backgroundColor: 'var(--bg)',
            color: 'var(--ink)',
            textDecoration: 'none',
            fontSize: '0.95rem',
            fontWeight: 800,
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            transition: 'transform 0.1s, box-shadow 0.1s',
          }}
        >
          ← Back to Quiz
        </Link>

        {/* Centered Title */}
        <h1
          style={{
            fontSize: 'clamp(2.2rem, 5vw, 3rem)',
            fontWeight: 900,
            color: 'var(--ink)',
            textAlign: 'center',
            marginBottom: '2rem',
            letterSpacing: '-0.02em',
          }}
        >
          Leaderboard
        </h1>

        {/* Level Tabs */}
        <div
          style={{
            display: 'flex',
            width: '100%',
            maxWidth: '480px',
            marginBottom: '2.5rem',
            border: '2px solid var(--ink)',
            boxShadow: '4px 4px 0 var(--ink)',
            backgroundColor: 'var(--bg)',
          }}
        >
          {(['easy', 'medium', 'hard'] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setLevel(lvl)}
              style={{
                flex: 1,
                padding: '0.85rem 0',
                border: 'none',
                borderRight: lvl !== 'hard' ? '2px solid var(--ink)' : 'none',
                backgroundColor: level === lvl ? 'var(--primary)' : 'var(--bg)',
                color: 'var(--ink)',
                fontSize: '1rem',
                fontWeight: 900,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                cursor: 'pointer',
                transition: 'background-color 0.15s, color 0.15s',
              }}
            >
              {lvl}
            </button>
          ))}
        </div>

        {loading ? (
          <div style={{ padding: '3rem', fontSize: '1.25rem', fontWeight: 800, color: 'var(--ink)' }}>
            Loading leaderboard...
          </div>
        ) : entries.length === 0 ? (
          <div
            style={{
              padding: '3rem 2rem',
              textAlign: 'center',
              border: '2px solid var(--ink)',
              boxShadow: '4px 4px 0 var(--ink)',
              backgroundColor: 'var(--bg)',
              width: '100%',
            }}
          >
            <p style={{ fontSize: '1.25rem', fontWeight: 900, marginBottom: '0.5rem', color: 'var(--ink)' }}>
              No attempts logged yet for {level} difficulty.
            </p>
            <p style={{ fontSize: '1rem', color: 'var(--ink)', opacity: 0.75 }}>
              Be the first to complete this challenge!
            </p>
          </div>
        ) : (
          <>
            {/* Podium for Top 3 */}
            {/* Palette: 1st --surface, 2nd --secondary, 3rd --bg, all with ink borders */}
            <div
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'center',
                gap: '0.75rem',
                marginBottom: '3rem',
                paddingTop: '2rem',
              }}
            >
              {/* 2nd Place: Left, --secondary */}
              <div
                style={{
                  flex: 1,
                  maxWidth: '190px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                }}
              >
                {second && (
                  <div style={{ textAlign: 'center', marginBottom: '0.75rem', width: '100%' }}>
                    <div
                      style={{
                        fontSize: '1.1rem',
                        fontWeight: 900,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        color: 'var(--ink)',
                      }}
                    >
                      {second.name}
                    </div>
                    <div style={{ fontSize: '0.9rem', fontWeight: 800, color: 'var(--ink)' }}>
                      {second.scorePercent}% • {formatDuration(second.durationSeconds)}
                    </div>
                  </div>
                )}
                <div
                  style={{
                    width: '100%',
                    height: '140px',
                    border: '2px solid var(--ink)',
                    backgroundColor: 'var(--secondary)',
                    boxShadow: '4px 4px 0 var(--ink)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <span style={{ fontSize: '2.5rem', fontWeight: 900, color: 'var(--ink)' }}>2</span>
                  <span style={{ fontSize: '0.75rem', fontWeight: 900, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                    Silver
                  </span>
                </div>
              </div>

              {/* 1st Place: Center, Tallest, --surface */}
              <div
                style={{
                  flex: 1,
                  maxWidth: '210px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                }}
              >
                {first && (
                  <div style={{ textAlign: 'center', marginBottom: '0.75rem', width: '100%' }}>
                    <div
                      style={{
                        display: 'inline-block',
                        backgroundColor: 'var(--surface)',
                        border: '2px solid var(--ink)',
                        padding: '0.15rem 0.5rem',
                        fontSize: '0.75rem',
                        fontWeight: 900,
                        letterSpacing: '0.05em',
                        textTransform: 'uppercase',
                        marginBottom: '0.35rem',
                        transform: 'rotate(-2deg)',
                        boxShadow: '2px 2px 0 var(--ink)',
                      }}
                    >
                      Champion
                    </div>
                    <div
                      style={{
                        fontSize: '1.25rem',
                        fontWeight: 900,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        color: 'var(--ink)',
                      }}
                    >
                      {first.name}
                    </div>
                    <div style={{ fontSize: '0.95rem', fontWeight: 900, color: 'var(--ink)' }}>
                      {first.scorePercent}% • {formatDuration(first.durationSeconds)}
                    </div>
                  </div>
                )}
                <div
                  style={{
                    width: '100%',
                    height: '190px',
                    border: '2px solid var(--ink)',
                    backgroundColor: 'var(--surface)',
                    boxShadow: '4px 4px 0 var(--ink)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <span style={{ fontSize: '3.5rem', fontWeight: 900, color: 'var(--ink)' }}>1</span>
                  <span style={{ fontSize: '0.8rem', fontWeight: 900, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                    Gold
                  </span>
                </div>
              </div>

              {/* 3rd Place: Right, --bg */}
              <div
                style={{
                  flex: 1,
                  maxWidth: '190px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                }}
              >
                {third && (
                  <div style={{ textAlign: 'center', marginBottom: '0.75rem', width: '100%' }}>
                    <div
                      style={{
                        fontSize: '1.1rem',
                        fontWeight: 900,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        color: 'var(--ink)',
                      }}
                    >
                      {third.name}
                    </div>
                    <div style={{ fontSize: '0.9rem', fontWeight: 800, color: 'var(--ink)' }}>
                      {third.scorePercent}% • {formatDuration(third.durationSeconds)}
                    </div>
                  </div>
                )}
                <div
                  style={{
                    width: '100%',
                    height: '110px',
                    border: '2px solid var(--ink)',
                    backgroundColor: 'var(--bg)',
                    boxShadow: '4px 4px 0 var(--ink)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <span style={{ fontSize: '2.25rem', fontWeight: 900, color: 'var(--ink)' }}>3</span>
                  <span style={{ fontSize: '0.75rem', fontWeight: 900, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                    Bronze
                  </span>
                </div>
              </div>
            </div>

            {/* Rest of the Leaderboard (Ranks 4 - 50) */}
            {rest.length > 0 && (
              <div
                style={{
                  width: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.75rem',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    padding: '0.75rem 1.25rem',
                    fontSize: '0.8rem',
                    fontWeight: 900,
                    textTransform: 'uppercase',
                    letterSpacing: '0.08em',
                    color: 'var(--ink)',
                    opacity: 0.75,
                  }}
                >
                  <span style={{ width: '50px' }}>Rank</span>
                  <span style={{ flex: 1 }}>Player</span>
                  <span style={{ width: '80px', textAlign: 'right' }}>Score</span>
                  <span style={{ width: '80px', textAlign: 'right' }}>Time</span>
                </div>

                {rest.map((entry) => (
                  <motion.div
                    key={`${entry.rank}-${entry.name}`}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      padding: '1rem 1.25rem',
                      backgroundColor: 'var(--bg)',
                      border: '2px solid var(--ink)',
                      boxShadow: '3px 3px 0 var(--ink)',
                    }}
                  >
                    <span style={{ width: '50px', fontSize: '1.1rem', fontWeight: 900, color: 'var(--ink)' }}>
                      #{entry.rank}
                    </span>
                    <span
                      style={{
                        flex: 1,
                        fontSize: '1.05rem',
                        fontWeight: 800,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        color: 'var(--ink)',
                      }}
                    >
                      {entry.name}
                    </span>
                    <span
                      style={{
                        width: '80px',
                        textAlign: 'right',
                        fontSize: '1.1rem',
                        fontWeight: 900,
                        color: 'var(--ink)',
                      }}
                    >
                      {entry.scorePercent}%
                    </span>
                    <span
                      style={{
                        width: '80px',
                        textAlign: 'right',
                        fontSize: '0.95rem',
                        fontWeight: 700,
                        color: 'var(--ink)',
                        opacity: 0.85,
                      }}
                    >
                      {formatDuration(entry.durationSeconds)}
                    </span>
                  </motion.div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </main>
  )
}
