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

function MedalIcon({ rank }: { rank: number }) {
  if (rank === 1) {
    // Gold Medal SVG
    return (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="10" fill="#F59E0B" />
        <circle cx="12" cy="12" r="7.5" fill="#FBBF24" />
        <text x="12" y="16" fontSize="11" fontWeight="900" fill="#78350F" textAnchor="middle">1</text>
      </svg>
    )
  }
  if (rank === 2) {
    // Silver Medal SVG
    return (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="10" fill="#9CA3AF" />
        <circle cx="12" cy="12" r="7.5" fill="#D1D5DB" />
        <text x="12" y="16" fontSize="11" fontWeight="900" fill="#374151" textAnchor="middle">2</text>
      </svg>
    )
  }
  if (rank === 3) {
    // Bronze Medal SVG
    return (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="10" fill="#B45309" />
        <circle cx="12" cy="12" r="7.5" fill="#D97706" />
        <text x="12" y="16" fontSize="11" fontWeight="900" fill="#FFFFFF" textAnchor="middle">3</text>
      </svg>
    )
  }
  return <span style={{ fontWeight: 700, color: 'var(--muted)', fontSize: '0.95rem' }}>#{rank}</span>
}

export default function LeaderboardPage() {
  const [level, setLevel] = useState<'easy' | 'medium' | 'hard'>('easy')
  const [entries, setEntries] = useState<LeaderboardItem[]>([])
  const [loading, setLoading] = useState(true)
  const [currentUserName, setCurrentUserName] = useState<string | null>(null)

  useEffect(() => {
    async function loadMe() {
      try {
        const res = await fetch('/api/users/me', { credentials: 'include' })
        if (res.ok) {
          const data = await res.json()
          if (data?.user?.name) {
            setCurrentUserName(data.user.name.trim())
          }
        }
      } catch {}
    }
    loadMe()
  }, [])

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

  return (
    <main
      style={{
        minHeight: '100vh',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '3rem 1.5rem 5rem',
        boxSizing: 'border-box',
        backgroundColor: 'var(--bg)',
        color: 'var(--text)',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '740px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          position: 'relative',
          zIndex: 2,
        }}
      >
        {/* Back button above title */}
        <Link
          href="/quiz"
          style={{
            alignSelf: 'center',
            marginBottom: '1.5rem',
            padding: '0.6rem 1.25rem',
            border: '1px solid var(--border)',
            borderRadius: '9999px',
            backgroundColor: 'var(--card)',
            color: 'var(--primary)',
            textDecoration: 'none',
            fontSize: '0.9rem',
            fontWeight: 700,
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            boxShadow: '0 2px 8px rgba(122, 12, 46, 0.05)',
            transition: 'background-color 0.2s',
          }}
        >
          ← Back to Quiz
        </Link>

        {/* Centered title with trophy SVG */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            marginBottom: '2rem',
            gap: '0.75rem',
          }}
        >
          <svg
            width="48"
            height="48"
            viewBox="0 0 64 64"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M20 10h24v14c0 7.18-5.37 13.15-12.5 13.9V42H40v4H24v-4h8.5v-4.1C25.37 37.15 20 31.18 20 24V10z"
              fill="url(#lb-trophy-crimson)"
            />
            <path d="M20 14c-4 0-6 2-6 5s2 5 6 5" stroke="#A3123F" strokeWidth="2.5" strokeLinecap="round" fill="none" />
            <path d="M44 14c4 0 6 2 6 5s-2 5-6 5" stroke="#A3123F" strokeWidth="2.5" strokeLinecap="round" fill="none" />
            <path d="M32 16l1.5 4.6h4.8l-3.9 2.8 1.5 4.6L32 25.2l-3.9 2.8 1.5-4.6-3.9-2.8h4.8z" fill="#FFFFFF" />
            <defs>
              <linearGradient id="lb-trophy-crimson" x1="20" y1="10" x2="44" y2="46" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#A3123F" />
                <stop offset="100%" stopColor="#7A0C2E" />
              </linearGradient>
            </defs>
          </svg>
          <h1
            style={{
              fontSize: 'clamp(2rem, 5vw, 2.75rem)',
              fontWeight: 800,
              color: 'var(--text)',
              textAlign: 'center',
              letterSpacing: '-0.02em',
            }}
          >
            <span style={{ color: 'var(--primary)' }}>Leader</span>board
          </h1>
        </div>

        {/* Level Tabs (pills) */}
        <div
          style={{
            display: 'flex',
            width: '100%',
            maxWidth: '480px',
            marginBottom: '2.5rem',
            backgroundColor: 'var(--card)',
            border: '1px solid var(--border)',
            borderRadius: '9999px',
            padding: '4px',
            boxShadow: '0 4px 16px rgba(122, 12, 46, 0.05)',
          }}
        >
          {(['easy', 'medium', 'hard'] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setLevel(lvl)}
              style={{
                flex: 1,
                padding: '0.7rem 0',
                borderRadius: '9999px',
                border: 'none',
                backgroundColor: level === lvl ? 'var(--primary)' : 'transparent',
                color: level === lvl ? '#FFFFFF' : 'var(--muted)',
                fontSize: '0.95rem',
                fontWeight: 700,
                textTransform: 'capitalize',
                cursor: 'pointer',
                boxShadow: level === lvl ? '0 4px 14px rgba(163, 18, 63, 0.28)' : 'none',
                transition: 'all 0.2s ease',
              }}
            >
              {lvl.charAt(0).toUpperCase() + lvl.slice(1)}
            </button>
          ))}
        </div>

        {loading ? (
          <div
            style={{
              padding: '4rem',
              fontSize: '1.1rem',
              fontWeight: 700,
              color: 'var(--muted)',
              textAlign: 'center',
            }}
          >
            Loading...
          </div>
        ) : entries.length === 0 ? (
          <div
            style={{
              padding: '4rem 2rem',
              textAlign: 'center',
              backgroundColor: 'var(--card)',
              border: '1px solid var(--border)',
              borderRadius: '24px',
              width: '100%',
              boxShadow: '0 10px 30px rgba(122, 12, 46, 0.06)',
            }}
          >
            <svg
              width="52"
              height="52"
              viewBox="0 0 64 64"
              fill="none"
              style={{ marginBottom: '1rem', opacity: 0.4 }}
            >
              <path
                d="M20 10h24v14c0 7.18-5.37 13.15-12.5 13.9V42H40v4H24v-4h8.5v-4.1C25.37 37.15 20 31.18 20 24V10z"
                stroke="#A3123F"
                strokeWidth="2"
                fill="none"
              />
            </svg>
            <p style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--text)', marginBottom: '0.5rem' }}>
              No players yet. Be the first!
            </p>
          </div>
        ) : (
          /* One white rounded card containing the ranked table */
          <div
            style={{
              width: '100%',
              backgroundColor: 'var(--card)',
              border: '1px solid var(--border)',
              borderRadius: '24px',
              boxShadow: '0 20px 45px rgba(122, 12, 46, 0.08), 0 4px 16px rgba(0,0,0,0.02)',
              overflow: 'hidden',
            }}
          >
            {/* Table Header */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '60px 1fr 100px 90px',
                padding: '1.1rem 1.5rem',
                backgroundColor: 'var(--card-2)',
                borderBottom: '1px solid var(--border)',
                fontSize: '0.8rem',
                fontWeight: 800,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                color: 'var(--primary)',
              }}
            >
              <span>#</span>
              <span>Player</span>
              <span style={{ textAlign: 'right' }}>Score</span>
              <span style={{ textAlign: 'right' }}>Time</span>
            </div>

            {/* Table Rows */}
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {entries.map((entry, idx) => {
                const isCurrentUser = currentUserName && entry.name.toLowerCase() === currentUserName.toLowerCase()
                const isZebra = idx % 2 === 1

                return (
                  <motion.div
                    key={`${entry.rank}-${entry.name}`}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.02 }}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '60px 1fr 100px 90px',
                      alignItems: 'center',
                      padding: '1rem 1.5rem',
                      backgroundColor: isCurrentUser
                        ? 'var(--card-2)'
                        : isZebra
                        ? '#FFFAF9'
                        : '#FFFFFF',
                      borderBottom: idx !== entries.length - 1 ? '1px solid var(--border)' : 'none',
                      transition: 'background-color 0.15s ease',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <MedalIcon rank={entry.rank} />
                    </div>

                    <div
                      style={{
                        fontSize: '1rem',
                        fontWeight: isCurrentUser ? 800 : 600,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        color: isCurrentUser ? 'var(--primary)' : 'var(--text)',
                        paddingRight: '0.5rem',
                      }}
                    >
                      {entry.name}
                      {isCurrentUser && (
                        <span
                          style={{
                            marginLeft: '0.5rem',
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            backgroundColor: 'var(--primary)',
                            color: '#FFFFFF',
                            padding: '0.15rem 0.5rem',
                            borderRadius: '9999px',
                          }}
                        >
                          You
                        </span>
                      )}
                    </div>

                    <span
                      style={{
                        textAlign: 'right',
                        fontSize: '1.05rem',
                        fontWeight: 800,
                        color: 'var(--primary)',
                      }}
                    >
                      {entry.scorePercent}%
                    </span>

                    <span
                      style={{
                        textAlign: 'right',
                        fontSize: '0.9rem',
                        fontWeight: 600,
                        color: 'var(--muted)',
                      }}
                    >
                      {formatDuration(entry.durationSeconds)}
                    </span>
                  </motion.div>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
