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

const optionLetters = ['A', 'B', 'C', 'D']

export default function QuestionCard({
  question,
  questionNumber,
  total,
  selectedIndex,
  onSelect,
}: Props) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={question.id}
        initial={{ opacity: 0, y: 32 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -32 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        style={{ width: '100%', maxWidth: '640px', margin: '0 auto' }}
      >
        {/* Progress */}
        <div style={{ marginBottom: '0.5rem', fontSize: '0.85rem', color: '#888' }}>
          Question {questionNumber} / {total}
        </div>
        <div
          style={{
            height: '4px',
            background: '#222',
            borderRadius: '2px',
            marginBottom: '1.5rem',
          }}
        >
          <div
            style={{
              height: '100%',
              width: `${(questionNumber / total) * 100}%`,
              background: '#6366f1',
              borderRadius: '2px',
              transition: 'width 0.3s ease',
            }}
          />
        </div>

        {/* Question text */}
        <motion.h2
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          style={{
            fontSize: '1.2rem',
            fontWeight: 600,
            lineHeight: 1.4,
            marginBottom: '1.5rem',
          }}
        >
          {question.question}
        </motion.h2>

        {/* Options */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {question.options.map((opt, idx) => {
            const selected = selectedIndex === idx
            return (
              <motion.button
                key={idx}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15 + idx * 0.07 }}
                onClick={() => onSelect(idx)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  padding: '0.85rem 1rem',
                  borderRadius: '0.75rem',
                  border: selected ? '2px solid #6366f1' : '2px solid #333',
                  background: selected ? 'rgba(99,102,241,0.12)' : 'transparent',
                  color: 'inherit',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'border-color 0.15s, background 0.15s',
                  fontSize: '0.95rem',
                  lineHeight: 1.4,
                }}
              >
                <span
                  style={{
                    width: '2rem',
                    height: '2rem',
                    borderRadius: '50%',
                    border: selected ? '2px solid #6366f1' : '2px solid #555',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    background: selected ? '#6366f1' : 'transparent',
                    color: selected ? '#fff' : '#888',
                    transition: 'all 0.15s',
                  }}
                >
                  {selected ? '✓' : optionLetters[idx]}
                </span>
                {opt}
              </motion.button>
            )
          })}
        </div>
      </motion.div>
    </AnimatePresence>
  )
}
