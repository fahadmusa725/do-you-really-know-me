'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import PercentInput from '@/components/PercentInput'
import QuestionCard from '@/components/QuestionCard'
import Result from '@/components/Result'

type Level = 'easy' | 'medium' | 'hard'
type Question = { id: string; question: string; options: string[] }

type QuizState =
  | { step: 'percent' }
  | { step: 'level'; guessPercent: number }
  | { step: 'questions'; guessPercent: number; level: Level; questions: Question[]; current: number; answers: (number | null)[] }
  | { step: 'result'; guessPercent: number; correctCount: number; wrongCount: number; totalQuestions: number; scorePercent: number }

const levelConfig: Record<Level, { label: string; count: number; desc: string }> = {
  easy: { label: 'Easy', count: 10, desc: '10 questions' },
  medium: { label: 'Medium', count: 15, desc: '15 questions' },
  hard: { label: 'Hard', count: 20, desc: '20 questions — all in' },
}

export default function QuizPage() {
  const router = useRouter()
  const [state, setState] = useState<QuizState>({ step: 'percent' })
  const [percentValue, setPercentValue] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const isPercentValid =
    percentValue !== '' &&
    /^\d+$/.test(percentValue) &&
    parseInt(percentValue, 10) >= 0 &&
    parseInt(percentValue, 10) <= 100

  const handlePercentNext = useCallback(() => {
    if (!isPercentValid) return
    setState({ step: 'level', guessPercent: parseInt(percentValue, 10) })
  }, [isPercentValid, percentValue])

  const handleLevelSelect = useCallback(
    async (level: Level, guessPercent: number) => {
      setLoading(true)
      setError('')
      try {
        const res = await fetch('/api/quiz/start', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ level }),
        })
        if (res.status === 401) {
          router.push('/auth')
          return
        }
        if (!res.ok) {
          const data = await res.json()
          throw new Error(data?.error || 'Failed to start quiz')
        }
        const data = await res.json()
        setState({
          step: 'questions',
          guessPercent,
          level,
          questions: data.questions,
          current: 0,
          answers: new Array(data.questions.length).fill(null),
        })
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Failed to start quiz')
      } finally {
        setLoading(false)
      }
    },
    [router],
  )

  const handleSelect = useCallback(
    (index: number) => {
      if (state.step !== 'questions') return
      const answers = [...state.answers]
      answers[state.current] = index
      setState({ ...state, answers })
    },
    [state],
  )

  const handleNext = useCallback(async () => {
    if (state.step !== 'questions') return
    const { current, questions, answers, level, guessPercent } = state

    if (current < questions.length - 1) {
      setState({ ...state, current: current + 1 })
      return
    }

    // Last question — submit
    setLoading(true)
    setError('')
    try {
      const payload = {
        level,
        guessPercent,
        answers: questions.map((q, i) => ({
          questionId: q.id,
          selectedIndex: answers[i] as number,
        })),
      }
      const res = await fetch('/api/quiz/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data?.error || 'Submission failed')
      }
      const data = await res.json()
      setState({
        step: 'result',
        guessPercent,
        correctCount: data.correctCount,
        wrongCount: data.wrongCount,
        totalQuestions: data.totalQuestions,
        scorePercent: data.scorePercent,
      })
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Submission failed')
    } finally {
      setLoading(false)
    }
  }, [state])

  const handleRetry = useCallback(() => {
    setPercentValue('')
    setState({ step: 'percent' })
  }, [])

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '2rem 1rem',
      }}
    >
      {error && (
        <div
          style={{
            position: 'fixed',
            top: '1rem',
            left: '50%',
            transform: 'translateX(-50%)',
            background: '#7f1d1d',
            color: '#fca5a5',
            padding: '0.65rem 1.25rem',
            borderRadius: '0.5rem',
            fontSize: '0.875rem',
            zIndex: 1000,
          }}
        >
          {error}
        </div>
      )}

      <AnimatePresence mode="wait">
        {state.step === 'percent' && (
          <motion.div
            key="percent"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -24 }}
            transition={{ duration: 0.3 }}
            style={{ textAlign: 'center', maxWidth: '480px', width: '100%', paddingTop: '4rem' }}
          >
            <motion.h1
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.1, duration: 0.5 }}
              style={{ fontSize: '1.75rem', fontWeight: 700, lineHeight: 1.3, marginBottom: '0.5rem' }}
            >
              Do you know me?
            </motion.h1>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.5 }}
              style={{ color: '#888', marginBottom: '2.5rem', fontSize: '1rem' }}
            >
              How many percent do you think you know me?
            </motion.p>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem' }}>
              <PercentInput value={percentValue} onChange={setPercentValue} />
              <button
                onClick={handlePercentNext}
                disabled={!isPercentValid}
                style={btnStyle(!isPercentValid)}
              >
                Next
              </button>
            </div>
          </motion.div>
        )}

        {state.step === 'level' && (
          <motion.div
            key="level"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -24 }}
            transition={{ duration: 0.3 }}
            style={{ textAlign: 'center', maxWidth: '480px', width: '100%', paddingTop: '4rem' }}
          >
            <h2 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '0.5rem' }}>
              Choose your challenge
            </h2>
            <p style={{ color: '#888', marginBottom: '2rem', fontSize: '0.9rem' }}>
              How many questions do you want to answer?
            </p>
            {loading ? (
              <p style={{ color: '#888' }}>Loading questions...</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {(['easy', 'medium', 'hard'] as Level[]).map((lvl) => {
                  const { label, count, desc } = levelConfig[lvl]
                  return (
                    <motion.button
                      key={lvl}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleLevelSelect(lvl, state.guessPercent)}
                      style={{
                        padding: '1rem 1.5rem',
                        borderRadius: '0.75rem',
                        border: '2px solid #333',
                        background: '#111',
                        color: '#e5e5e5',
                        cursor: 'pointer',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        fontSize: '1rem',
                        fontWeight: 600,
                        transition: 'border-color 0.15s',
                      }}
                      onMouseOver={(e) =>
                        ((e.currentTarget as HTMLButtonElement).style.borderColor = '#6366f1')
                      }
                      onMouseOut={(e) =>
                        ((e.currentTarget as HTMLButtonElement).style.borderColor = '#333')
                      }
                    >
                      <span>{label}</span>
                      <span style={{ fontSize: '0.8rem', color: '#777', fontWeight: 400 }}>
                        {desc}
                      </span>
                    </motion.button>
                  )
                })}
              </div>
            )}
          </motion.div>
        )}

        {state.step === 'questions' && (
          <motion.div
            key="questions"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.25 }}
            style={{ width: '100%', maxWidth: '640px' }}
          >
            <QuestionCard
              question={state.questions[state.current]}
              questionNumber={state.current + 1}
              total={state.questions.length}
              selectedIndex={state.answers[state.current]}
              onSelect={handleSelect}
            />
            <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'flex-end' }}>
              <button
                onClick={handleNext}
                disabled={state.answers[state.current] === null || loading}
                style={btnStyle(state.answers[state.current] === null || loading)}
              >
                {loading
                  ? 'Submitting...'
                  : state.current < state.questions.length - 1
                    ? 'Next'
                    : 'Submit'}
              </button>
            </div>
          </motion.div>
        )}

        {state.step === 'result' && (
          <motion.div
            key="result"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
            style={{ width: '100%' }}
          >
            <Result
              correctCount={state.correctCount}
              wrongCount={state.wrongCount}
              totalQuestions={state.totalQuestions}
              scorePercent={state.scorePercent}
              guessPercent={state.guessPercent}
              onRetry={handleRetry}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function btnStyle(disabled: boolean): React.CSSProperties {
  return {
    padding: '0.75rem 2.5rem',
    borderRadius: '999px',
    background: disabled ? '#333' : '#6366f1',
    color: disabled ? '#666' : '#fff',
    border: 'none',
    fontSize: '1rem',
    fontWeight: 600,
    cursor: disabled ? 'not-allowed' : 'pointer',
    transition: 'background 0.15s',
  }
}
