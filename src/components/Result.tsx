'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import confetti from 'canvas-confetti'
import Link from 'next/link'
import { generateShareCard } from '@/lib/generateShareCard'
import { GuessChoice } from '@/lib/quizSession'

type Props = {
  totalQuestions: number
  correctCount: number
  wrongCount: number
  scorePercent: number
  guessChoice: GuessChoice
  playerName?: string
  onRetry: () => void
}

function getScoreMessage(score: number): string {
  if (score >= 90) return 'Are you secretly stalking me? 😂'
  if (score >= 70) return 'Okay, you actually know me!'
  if (score >= 51) return 'Not bad, but you need more practice!'
  if (score >= 31) return "You're still a mystery solver."
  return 'Do we even know each other? 😂'
}

function getRatingComparison(guess: GuessChoice, score: number): string {
  const expectedMap: Record<GuessChoice, number> = {
    little: 25,
    pretty_well: 50,
    almost_everything: 75,
    inside_out: 95,
  }
  const expected = expectedMap[guess]
  const diff = score - expected

  if (Math.abs(diff) <= 10) {
    return 'Your self-rating was spot on!'
  }
  if (diff > 10) {
    return `Way too humble! You scored ${score}% after rating yourself lower.`
  }
  return `A bit overconfident! Expected ${expected}%, landed on ${score}%.`
}

export default function Result({
  totalQuestions,
  correctCount,
  wrongCount,
  scorePercent,
  guessChoice,
  playerName = 'Player',
  onRetry,
}: Props) {
  const [displayScore, setDisplayScore] = useState(0)
  const [countFinished, setCountFinished] = useState(false)
  const [sharing, setSharing] = useState(false)
  const [copyFeedback, setCopyFeedback] = useState(false)
  const celebrationTriggeredRef = useRef(false)

  // Count up over 1.5s
  useEffect(() => {
    const duration = 1500
    const start = performance.now()
    let rafId = 0

    function step(now: number) {
      const elapsed = now - start
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplayScore(Math.round(eased * scorePercent))

      if (progress < 1) {
        rafId = requestAnimationFrame(step)
      } else {
        setDisplayScore(scorePercent)
        setCountFinished(true)
      }
    }

    rafId = requestAnimationFrame(step)
    return () => cancelAnimationFrame(rafId)
  }, [scorePercent])

  // Confetti and sound
  useEffect(() => {
    if (!countFinished || celebrationTriggeredRef.current) return
    celebrationTriggeredRef.current = true
    let confettiRafId = 0

    if (scorePercent < 20) {
      try {
        const audio = new Audio('/sounds/laugh.mp3')
        audio.play().catch(() => {})
      } catch {}
    }

    if (scorePercent > 90) {
      const duration = 3500
      const end = Date.now() + duration
      const palette = ['#A3123F', '#7A0C2E', '#F7C9D6', '#FFFFFF', '#D97706', '#F59E0B', '#FDEBF0']

      const frame = () => {
        confetti({
          particleCount: 8,
          angle: 60,
          spread: 55,
          origin: { x: 0, y: 0.7 },
          colors: palette,
        })
        confetti({
          particleCount: 8,
          angle: 120,
          spread: 55,
          origin: { x: 1, y: 0.7 },
          colors: palette,
        })
        confetti({
          particleCount: 5,
          angle: 90,
          spread: 65,
          origin: { x: 0.5, y: 0.6 },
          colors: palette,
        })
        if (Date.now() < end) {
          confettiRafId = requestAnimationFrame(frame)
        }
      }
      confettiRafId = requestAnimationFrame(frame)
    }

    return () => {
      if (confettiRafId) cancelAnimationFrame(confettiRafId)
    }
  }, [countFinished, scorePercent])

  const handleShare = useCallback(async () => {
    setSharing(true)
    try {
      const blob = await generateShareCard(scorePercent, playerName)
      const file = new File([blob], 'quiz-result.png', { type: 'image/png' })
      const shareUrl = window.location.origin

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: 'Do You Really Know Me?',
          text: `I scored ${scorePercent}% on Fahad's quiz. Think you can beat me?`,
          url: shareUrl,
        })
      } else {
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `quiz-score-${scorePercent}percent.png`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(url)

        if (navigator.clipboard) {
          await navigator.clipboard.writeText(shareUrl)
          setCopyFeedback(true)
          setTimeout(() => setCopyFeedback(false), 2500)
        }
      }
    } catch {
      // User cancelled or failed gracefully
    } finally {
      setSharing(false)
    }
  }, [scorePercent, playerName])

  return (
    <div
      className="result-viewport"
      style={{
        width: '100%',
        maxWidth: '560px',
        height: '100dvh',
        maxHeight: '100vh',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: 'clamp(12px, 2.5vh, 24px) 1rem',
        gap: 'clamp(8px, 1.8vh, 20px)',
        boxSizing: 'border-box',
      }}
    >
      <style>{`
        .result-actions-row {
          display: flex;
          flex-direction: column;
          gap: 8px;
          width: 100%;
        }
        @media (min-width: 480px) {
          .result-actions-row {
            flex-direction: row;
          }
        }
      `}</style>

      {/* Inline SVG Trophy */}
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20, delay: 0.1 }}
        style={{
          width: 'clamp(48px, 9vh, 80px)',
          height: 'clamp(48px, 9vh, 80px)',
          flexShrink: 0,
        }}
      >
        <svg
          width="100%"
          height="100%"
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle cx="32" cy="32" r="32" fill="var(--card-2)" />
          <path
            d="M20 14h24v14c0 7.18-5.37 13.15-12.5 13.9V46H40v4H24v-4h8.5v-4.1C25.37 41.15 20 35.18 20 28V14z"
            fill="url(#trophy-grad-crimson)"
          />
          <path
            d="M20 18c-4 0-6 2-6 5s2 5 6 5"
            stroke="url(#trophy-grad-crimson)"
            strokeWidth="2.5"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M44 18c4 0 6 2 6 5s-2 5-6 5"
            stroke="url(#trophy-grad-crimson)"
            strokeWidth="2.5"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M32 20l1.5 4.6h4.8l-3.9 2.8 1.5 4.6L32 29.2l-3.9 2.8 1.5-4.6-3.9-2.8h4.8z"
            fill="#FFFFFF"
          />
          <defs>
            <linearGradient id="trophy-grad-crimson" x1="20" y1="14" x2="44" y2="52" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#A3123F" />
              <stop offset="100%" stopColor="#7A0C2E" />
            </linearGradient>
          </defs>
        </svg>
      </motion.div>

      {/* Large crimson score Count-up */}
      <motion.div
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.4 }}
        style={{
          fontSize: 'clamp(3.5rem, 14vh, 7rem)',
          fontWeight: 900,
          lineHeight: 0.9,
          letterSpacing: '-0.04em',
          color: 'var(--primary)',
        }}
      >
        {displayScore}%
      </motion.div>

      {/* Score Message */}
      <p
        style={{
          fontSize: 'clamp(1.1rem, 3vh, 1.75rem)',
          fontWeight: 800,
          color: 'var(--text)',
          lineHeight: 1.25,
        }}
      >
        {getScoreMessage(scorePercent)}
      </p>

      {/* Stats Breakdown Card */}
      <div
        style={{
          width: '100%',
          display: 'flex',
          justifyContent: 'space-around',
          padding: 'clamp(10px, 1.8vh, 18px) 1rem',
          backgroundColor: 'var(--card)',
          border: '1px solid var(--border)',
          borderRadius: '20px',
          boxShadow: '0 10px 30px rgba(122, 12, 46, 0.06)',
          boxSizing: 'border-box',
        }}
      >
        {[
          { label: 'Total', value: totalQuestions },
          { label: 'Correct', value: correctCount },
          { label: 'Incorrect', value: wrongCount },
        ].map(({ label, value }) => (
          <div key={label}>
            <div
              style={{
                fontSize: 'clamp(1.5rem, 4vh, 2.25rem)',
                fontWeight: 800,
                lineHeight: 1.1,
                color: label === 'Correct' ? 'var(--primary)' : 'var(--text)',
              }}
            >
              {value}
            </div>
            <div
              style={{
                fontSize: '0.72rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.07em',
                color: 'var(--muted)',
                marginTop: '0.15rem',
              }}
            >
              {label}
            </div>
          </div>
        ))}
      </div>

      {/* Comparison Line */}
      <div
        style={{
          width: '100%',
          padding: 'clamp(8px, 1.4vh, 14px) 1rem',
          backgroundColor: 'var(--card-2)',
          border: '1px solid var(--border)',
          borderRadius: '14px',
          boxSizing: 'border-box',
        }}
      >
        <span
          style={{
            fontSize: 'clamp(0.85rem, 2vh, 0.95rem)',
            fontWeight: 600,
            color: 'var(--text)',
            lineHeight: 1.35,
          }}
        >
          {getRatingComparison(guessChoice, scorePercent)}
        </span>
      </div>

      {copyFeedback && (
        <div
          style={{
            backgroundColor: 'var(--card-2)',
            border: '1px solid var(--primary)',
            borderRadius: '9999px',
            padding: '0.35rem 1rem',
            fontSize: '0.8rem',
            fontWeight: 700,
            color: 'var(--primary)',
          }}
        >
          Share link copied to clipboard!
        </div>
      )}

      {/* Action Buttons */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '8px',
          width: '100%',
        }}
      >
        <div className="result-actions-row">
          <motion.button
            type="button"
            onClick={handleShare}
            disabled={sharing}
            whileHover={{ scale: 1.01, boxShadow: '0 8px 24px rgba(163, 18, 63, 0.35)' }}
            whileTap={{ scale: 0.99 }}
            style={{
              flex: 1,
              minHeight: '46px',
              backgroundColor: 'var(--primary)',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: '9999px',
              fontSize: '0.95rem',
              fontWeight: 700,
              cursor: sharing ? 'not-allowed' : 'pointer',
              boxShadow: '0 4px 18px rgba(163, 18, 63, 0.25)',
            }}
          >
            {sharing ? 'Generating...' : 'Share Result'}
          </motion.button>

          <Link
            href="/leaderboard"
            style={{
              flex: 1,
              minHeight: '46px',
              backgroundColor: 'var(--card)',
              color: 'var(--primary)',
              border: '1.5px solid var(--primary)',
              borderRadius: '9999px',
              fontSize: '0.95rem',
              fontWeight: 700,
              textDecoration: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxSizing: 'border-box',
              boxShadow: '0 4px 16px rgba(122, 12, 46, 0.06)',
            }}
          >
            View Leaderboard
          </Link>
        </div>

        <motion.button
          type="button"
          onClick={onRetry}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          style={{
            minHeight: '44px',
            padding: '0 1.5rem',
            backgroundColor: 'transparent',
            color: 'var(--muted)',
            border: '1px solid var(--border)',
            borderRadius: '9999px',
            fontSize: '0.9rem',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Play Again
        </motion.button>
      </div>
    </div>
  )
}
