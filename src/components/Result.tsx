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
  if (score >= 31) return "You're still a mystery to me!"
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
    return `You were way too humble! You scored ${score}% after rating yourself lower.`
  }
  return `A bit overconfident! You expected ${expected}% but landed on ${score}%.`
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

  // Count up animation over 1.5s
  useEffect(() => {
    const duration = 1500
    const start = performance.now()

    function step(now: number) {
      const elapsed = now - start
      const progress = Math.min(elapsed / duration, 1)
      const current = Math.round(progress * scorePercent)
      setDisplayScore(current)

      if (progress < 1) {
        requestAnimationFrame(step)
      } else {
        setDisplayScore(scorePercent)
        setCountFinished(true)
      }
    }

    requestAnimationFrame(step)
  }, [scorePercent])

  // Sound and theme palette confetti triggers
  useEffect(() => {
    if (!countFinished || celebrationTriggeredRef.current) return
    celebrationTriggeredRef.current = true

    if (scorePercent < 20) {
      try {
        const audio = new Audio('/sounds/laugh.mp3')
        audio.play().catch(() => {})
      } catch {}
    }

    if (scorePercent > 90) {
      const duration = 3000
      const end = Date.now() + duration
      const palette = ['#FFF9E9', '#FFF1A8', '#8B78C8', '#C9B9F0', '#29243A']

      const frame = () => {
        confetti({
          particleCount: 7,
          angle: 60,
          spread: 55,
          origin: { x: 0, y: 0.7 },
          colors: palette,
        })
        confetti({
          particleCount: 7,
          angle: 120,
          spread: 55,
          origin: { x: 1, y: 0.7 },
          colors: palette,
        })
        confetti({
          particleCount: 5,
          angle: 90,
          spread: 70,
          origin: { x: 0.5, y: 0.6 },
          colors: palette,
        })
        if (Date.now() < end) requestAnimationFrame(frame)
      }
      frame()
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
      // User cancelled share or failed gracefully
    } finally {
      setSharing(false)
    }
  }, [scorePercent, playerName])

  return (
    <div
      style={{
        width: '100%',
        maxWidth: '560px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
      }}
    >
      {/* Top sticker badge */}
      <div
        style={{
          display: 'inline-block',
          backgroundColor: 'var(--surface)',
          border: '2px solid var(--ink)',
          boxShadow: '2px 2px 0 var(--ink)',
          padding: '0.25rem 0.85rem',
          fontSize: '0.85rem',
          fontWeight: 900,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: 'var(--ink)',
          marginBottom: '1.25rem',
          transform: 'rotate(-2deg)',
        }}
      >
        Quiz Complete
      </div>

      {/* Main Score Counter */}
      <motion.div
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.4 }}
        style={{
          fontSize: 'clamp(5.5rem, 16vw, 8rem)',
          fontWeight: 900,
          lineHeight: 0.9,
          letterSpacing: '-0.04em',
          color: 'var(--ink)',
          marginBottom: '0.5rem',
        }}
      >
        {displayScore}%
      </motion.div>

      {/* Funny Score Message */}
      <p
        style={{
          fontSize: 'clamp(1.2rem, 3.5vw, 1.5rem)',
          fontWeight: 800,
          color: 'var(--ink)',
          marginBottom: '1.75rem',
          lineHeight: 1.3,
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
          padding: '1.25rem 1rem',
          backgroundColor: 'var(--bg)',
          border: '2px solid var(--ink)',
          boxShadow: '4px 4px 0 var(--ink)',
          marginBottom: '1.5rem',
          boxSizing: 'border-box',
        }}
      >
        <div>
          <div style={{ fontSize: '1.75rem', fontWeight: 900, color: 'var(--ink)' }}>{totalQuestions}</div>
          <div style={{ fontSize: '0.8rem', fontWeight: 800, textTransform: 'uppercase', opacity: 0.75 }}>Total</div>
        </div>
        <div style={{ width: '2px', backgroundColor: 'var(--ink)' }} />
        <div>
          <div style={{ fontSize: '1.75rem', fontWeight: 900, color: 'var(--ink)' }}>{correctCount}</div>
          <div style={{ fontSize: '0.8rem', fontWeight: 800, textTransform: 'uppercase', opacity: 0.75 }}>Correct</div>
        </div>
        <div style={{ width: '2px', backgroundColor: 'var(--ink)' }} />
        <div>
          <div style={{ fontSize: '1.75rem', fontWeight: 900, color: 'var(--ink)' }}>{wrongCount}</div>
          <div style={{ fontSize: '0.8rem', fontWeight: 800, textTransform: 'uppercase', opacity: 0.75 }}>Incorrect</div>
        </div>
      </div>

      {/* Comparison against self rating */}
      <div
        style={{
          width: '100%',
          padding: '1.1rem 1.25rem',
          backgroundColor: 'var(--surface)',
          border: '2px solid var(--ink)',
          boxShadow: '3px 3px 0 var(--ink)',
          marginBottom: '2.5rem',
          boxSizing: 'border-box',
        }}
      >
        <span style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--ink)', lineHeight: 1.4 }}>
          {getRatingComparison(guessChoice, scorePercent)}
        </span>
      </div>

      {copyFeedback && (
        <div
          style={{
            backgroundColor: 'var(--surface)',
            border: '2px solid var(--ink)',
            boxShadow: '2px 2px 0 var(--ink)',
            padding: '0.5rem 1rem',
            fontSize: '0.85rem',
            fontWeight: 800,
            marginBottom: '1rem',
            color: 'var(--ink)',
          }}
        >
          Share link copied to clipboard!
        </div>
      )}

      {/* 3 Action Buttons */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem', width: '100%' }}>
        <motion.button
          type="button"
          onClick={handleShare}
          disabled={sharing}
          whileHover={{ x: -2, y: -2, boxShadow: '6px 6px 0 var(--ink)' }}
          whileTap={{ x: 2, y: 2, boxShadow: '2px 2px 0 var(--ink)' }}
          style={{
            width: '100%',
            minHeight: '56px',
            backgroundColor: 'var(--primary)',
            color: 'var(--ink)',
            border: '2px solid var(--ink)',
            boxShadow: '4px 4px 0 var(--ink)',
            fontSize: '1.125rem',
            fontWeight: 900,
            cursor: sharing ? 'not-allowed' : 'pointer',
            transition: 'transform 0.1s, box-shadow 0.1s',
          }}
        >
          {sharing ? 'Generating Card...' : 'Share Result'}
        </motion.button>

        <Link
          href="/leaderboard"
          style={{
            width: '100%',
            minHeight: '56px',
            backgroundColor: 'var(--secondary)',
            color: 'var(--ink)',
            border: '2px solid var(--ink)',
            boxShadow: '4px 4px 0 var(--ink)',
            fontSize: '1.125rem',
            fontWeight: 900,
            textDecoration: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxSizing: 'border-box',
            transition: 'transform 0.1s, box-shadow 0.1s',
          }}
        >
          View Leaderboard
        </Link>

        <motion.button
          type="button"
          onClick={onRetry}
          whileHover={{ x: -2, y: -2, boxShadow: '6px 6px 0 var(--ink)' }}
          whileTap={{ x: 2, y: 2, boxShadow: '2px 2px 0 var(--ink)' }}
          style={{
            width: '100%',
            minHeight: '56px',
            backgroundColor: 'var(--bg)',
            color: 'var(--ink)',
            border: '2px solid var(--ink)',
            boxShadow: '4px 4px 0 var(--ink)',
            fontSize: '1.125rem',
            fontWeight: 800,
            cursor: 'pointer',
            transition: 'transform 0.1s, box-shadow 0.1s',
          }}
        >
          Play Again
        </motion.button>
      </div>
    </div>
  )
}
