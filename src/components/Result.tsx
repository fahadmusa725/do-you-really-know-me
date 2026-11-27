'use client'

import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import confetti from 'canvas-confetti'

type Props = {
  correctCount: number
  wrongCount: number
  scorePercent: number
  onRetry?: () => void
}

function getMessage(score: number): string {
  if (score >= 70) return 'You know me really well'
  if (score >= 40) return 'You know me a little'
  return "You don't know me"
}

export default function Result({
  correctCount,
  wrongCount,
  scorePercent,
}: Props) {
  const firedRef = useRef(false)

  useEffect(() => {
    if (firedRef.current) return
    firedRef.current = true

    if (scorePercent < 20) {
      try {
        const audio = new Audio('/sounds/laugh.mp3')
        audio.play().catch(() => {})
      } catch {}
    }

    if (scorePercent > 90) {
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
      <h1 style={{ fontSize: '2.5rem', fontWeight: 800 }}>{scorePercent}%</h1>
      <p style={{ fontSize: '1.25rem', fontWeight: 600 }}>
        {correctCount} correct, {wrongCount} wrong
      </p>
      <p style={{ fontSize: '1.25rem', fontWeight: 600, color: '#a5b4fc' }}>{message}</p>
    </motion.div>
  )
}
