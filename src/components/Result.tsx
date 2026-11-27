'use client'

import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import confetti from 'canvas-confetti'

type Props = {
  correctCount: number
  wrongCount: number
  totalQuestions: number
  scorePercent: number
  guessPercent: number
  onRetry: () => void
}

function getMessage(score: number): string {
  if (score >= 70) return 'You know me really well'
  if (score >= 40) return 'You know me a little'
  return "You don't know me"
}

export default function Result({
  correctCount,
  wrongCount,
  totalQuestions,
  scorePercent,
  guessPercent,
  onRetry,
}: Props) {
  const firedRef = useRef(false)

  useEffect(() => {
    if (firedRef.current) return
    firedRef.current = true

    if (scorePercent < 20) {
      // Play laugh sound
      try {
        const audio = new Audio('/sounds/laugh.mp3')
        audio.play().catch(() => {
          // Blocked or file missing — ignore
        })
      } catch {
        // Audio constructor failed — ignore
      }
    }

    if (scorePercent > 90) {
      // Firecracker confetti
      const duration = 3000
      const end = Date.now() + duration

      const frame = () => {
        confetti({
          particleCount: 7,
          angle: 60,
          spread: 55,
          origin: { x: 0, y: 0.7 },
        })
        confetti({
          particleCount: 7,
          angle: 120,
          spread: 55,
          origin: { x: 1, y: 0.7 },
        })
        confetti({
          particleCount: 5,
          angle: 90,
          spread: 70,
          origin: { x: 0.5, y: 0.6 },
        })
        if (Date.now() < end) requestAnimationFrame(frame)
      }
      frame()
    }
  }, [scorePercent])

  const message = getMessage(scorePercent)
  const diff = scorePercent - guessPercent

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '1.25rem',
        textAlign: 'center',
        maxWidth: '500px',
        margin: '0 auto',
        padding: '2rem 1rem',
      }}
    >
      <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>{scorePercent}%</h1>
      <p style={{ fontSize: '1.25rem', fontWeight: 600, color: '#a5b4fc' }}>{message}</p>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '1rem',
          width: '100%',
          marginTop: '0.5rem',
        }}
      >
        <Stat label="Correct" value={correctCount} color="#4ade80" />
        <Stat label="Wrong" value={wrongCount} color="#f87171" />
        <Stat label="Total" value={totalQuestions} color="#94a3b8" />
        <Stat label="Your guess" value={`${guessPercent}%`} color="#fb923c" />
      </div>

      <p style={{ color: '#888', fontSize: '0.9rem', marginTop: '0.25rem' }}>
        {diff > 0
          ? `You scored ${diff}% higher than you guessed`
          : diff < 0
            ? `You scored ${Math.abs(diff)}% lower than you guessed`
            : 'Your guess was spot on!'}
      </p>

      <button
        onClick={onRetry}
        style={{
          marginTop: '1rem',
          padding: '0.75rem 2.5rem',
          borderRadius: '999px',
          background: '#6366f1',
          color: '#fff',
          border: 'none',
          fontSize: '1rem',
          fontWeight: 600,
          cursor: 'pointer',
          transition: 'opacity 0.15s',
        }}
        onMouseOver={(e) => ((e.target as HTMLButtonElement).style.opacity = '0.85')}
        onMouseOut={(e) => ((e.target as HTMLButtonElement).style.opacity = '1')}
      >
        Try Again
      </button>
    </motion.div>
  )
}

function Stat({ label, value, color }: { label: string; value: number | string; color: string }) {
  return (
    <div
      style={{
        padding: '1rem',
        borderRadius: '0.75rem',
        border: '1px solid #2a2a2a',
        background: '#111',
      }}
    >
      <div style={{ fontSize: '1.5rem', fontWeight: 800, color }}>{value}</div>
      <div style={{ fontSize: '0.8rem', color: '#777', marginTop: '0.25rem' }}>{label}</div>
    </div>
  )
}
