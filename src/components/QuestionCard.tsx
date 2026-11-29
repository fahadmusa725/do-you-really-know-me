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

export default function QuestionCard({
  question,
  questionNumber,
  total,
  selectedIndex,
  onSelect,
}: Props) {
  const progressPercent = (questionNumber / total) * 100

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Progress bar and counter */}
      <div style={{ width: '100%', marginBottom: '2.5rem' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'baseline',
            marginBottom: '0.65rem',
          }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              backgroundColor: 'var(--surface)',
              border: '2px solid var(--ink)',
              boxShadow: '2px 2px 0 var(--ink)',
              padding: '0.2rem 0.6rem',
              fontSize: '0.8rem',
              fontWeight: 900,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              color: 'var(--ink)',
              transform: 'rotate(-1.5deg)',
            }}
          >
            Question {questionNumber} of {total}
          </div>
          <span style={{ fontSize: '1.125rem', fontWeight: 900, color: 'var(--ink)' }}>
            {Math.round(progressPercent)}%
          </span>
        </div>
        {/* Track with 2px ink border */}
        <div
          style={{
            height: '14px',
            width: '100%',
            backgroundColor: 'var(--bg)',
            border: '2px solid var(--ink)',
            boxShadow: '3px 3px 0 var(--ink)',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            style={{
              height: '100%',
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
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            style={{
              fontSize: 'clamp(1.75rem, 3.5vw, 2.5rem)',
              fontWeight: 900,
              lineHeight: 1.25,
              textAlign: 'center',
              marginBottom: '2.5rem',
              color: 'var(--ink)',
              letterSpacing: '-0.02em',
            }}
          >
            {question.question}
          </motion.h2>

          {/* 4 options staggered */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem',
              width: '100%',
            }}
          >
            {question.options.map((option, idx) => {
              const isSelected = selectedIndex === idx
              return (
                <motion.button
                  key={idx}
                  type="button"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + idx * 0.05, duration: 0.22 }}
                  whileHover={{ x: -2, y: -2, boxShadow: '6px 6px 0 var(--ink)' }}
                  whileTap={{ x: 2, y: 2, boxShadow: '2px 2px 0 var(--ink)' }}
                  onClick={() => onSelect(idx)}
                  style={{
                    width: '100%',
                    minHeight: '60px',
                    padding: '1rem 1.25rem',
                    fontSize: '1.125rem',
                    fontWeight: isSelected ? 900 : 700,
                    textAlign: 'left',
                    backgroundColor: isSelected ? 'var(--ink)' : 'var(--bg)',
                    color: isSelected ? 'var(--bg)' : 'var(--ink)',
                    border: '2px solid var(--ink)',
                    boxShadow: isSelected ? '4px 4px 0 var(--ink)' : '4px 4px 0 var(--ink)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    boxSizing: 'border-box',
                    transition: 'background-color 0.15s, color 0.15s, transform 0.1s, box-shadow 0.1s',
                  }}
                >
                  <span style={{ paddingRight: '1rem', lineHeight: 1.35 }}>{option}</span>
                  {isSelected && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      style={{
                        fontSize: '1.35rem',
                        fontWeight: 900,
                        lineHeight: 1,
                        color: 'var(--bg)',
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
