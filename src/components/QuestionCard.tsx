'use client'

import { motion, AnimatePresence } from 'framer-motion'

type Question = {
  id: string
  question: string
  options: string[]
}

type Props = {
  question: Question
  questionNumber: number
  total: number
  selectedIndex: number | null
  onSelect: (index: number) => void
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D']

export default function QuestionCard({
  question,
  questionNumber,
  total,
  selectedIndex,
  onSelect,
}: Props) {
  const progressPercent = (questionNumber / total) * 100

  return (
    <div
      style={{
        width: '100%',
        backgroundColor: 'var(--card)',
        border: '1px solid var(--border)',
        borderRadius: '24px',
        padding: '2.25rem 2rem',
        boxShadow: '0 20px 45px rgba(122, 12, 46, 0.08), 0 4px 16px rgba(0,0,0,0.03)',
        boxSizing: 'border-box',
      }}
    >
      {/* Progress bar and counter */}
      <div style={{ width: '100%', marginBottom: '2rem' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '0.85rem',
          }}
        >
          <span
            style={{
              fontSize: '0.8rem',
              fontWeight: 700,
              color: 'var(--muted)',
              textTransform: 'uppercase',
              letterSpacing: '0.07em',
            }}
          >
            Progress
          </span>
          <span
            style={{
              fontSize: '0.85rem',
              fontWeight: 800,
              backgroundColor: 'var(--card-2)',
              color: 'var(--primary)',
              padding: '0.25rem 0.75rem',
              borderRadius: '9999px',
              border: '1px solid var(--border)',
            }}
          >
            Question {questionNumber} / {total}
          </span>
        </div>
        <div
          style={{
            height: '8px',
            width: '100%',
            backgroundColor: 'var(--card-2)',
            borderRadius: '9999px',
            overflow: 'hidden',
          }}
        >
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            style={{
              height: '100%',
              borderRadius: '9999px',
              backgroundColor: 'var(--primary)',
            }}
          />
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={question.id}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3, ease: 'easeInOut' }}
          style={{ width: '100%' }}
        >
          {/* Question text */}
          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            style={{
              fontSize: 'clamp(1.5rem, 3.5vw, 2.1rem)',
              fontWeight: 800,
              lineHeight: 1.3,
              textAlign: 'center',
              marginBottom: '2rem',
              color: 'var(--text)',
              letterSpacing: '-0.02em',
            }}
          >
            {question.question}
          </motion.h2>

          {/* 4 options with lettered circles */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '0.85rem',
              width: '100%',
            }}
          >
            {question.options.map((option, idx) => {
              const isSelected = selectedIndex === idx
              return (
                <motion.button
                  key={idx}
                  type="button"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.08 + idx * 0.05, duration: 0.22 }}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => onSelect(idx)}
                  style={{
                    width: '100%',
                    minHeight: '62px',
                    padding: '0.9rem 1.25rem',
                    fontSize: '1rem',
                    fontWeight: isSelected ? 700 : 500,
                    textAlign: 'left',
                    backgroundColor: isSelected ? 'var(--primary)' : 'var(--card)',
                    color: isSelected ? '#FFFFFF' : 'var(--text)',
                    border: isSelected
                      ? '1px solid var(--primary)'
                      : '1px solid var(--border)',
                    borderRadius: '9999px',
                    boxShadow: isSelected
                      ? '0 6px 18px rgba(163, 18, 63, 0.25)'
                      : '0 2px 8px rgba(122, 12, 46, 0.04)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1rem',
                    boxSizing: 'border-box',
                    transition: 'all 0.2s ease',
                  }}
                >
                  {/* Lettered circle */}
                  <span
                    style={{
                      flexShrink: 0,
                      width: '34px',
                      height: '34px',
                      borderRadius: '50%',
                      backgroundColor: isSelected ? 'rgba(255, 255, 255, 0.2)' : 'var(--card-2)',
                      border: isSelected
                        ? '1px solid rgba(255, 255, 255, 0.4)'
                        : '1px solid var(--border)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.85rem',
                      fontWeight: 800,
                      color: isSelected ? '#FFFFFF' : 'var(--primary)',
                      transition: 'all 0.2s ease',
                    }}
                  >
                    {OPTION_LETTERS[idx]}
                  </span>

                  <span style={{ flex: 1, lineHeight: 1.4 }}>{option}</span>

                  {isSelected && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                      style={{
                        flexShrink: 0,
                        width: '24px',
                        height: '24px',
                        borderRadius: '50%',
                        backgroundColor: '#FFFFFF',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.85rem',
                        color: 'var(--primary)',
                        fontWeight: 900,
                      }}
                    >
                      ✓
                    </motion.span>
                  )}
                </motion.button>
              )
            })}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
