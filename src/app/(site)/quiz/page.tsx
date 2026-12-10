'use client'

import { useState, useCallback, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import QuestionCard from '@/components/QuestionCard'
import Result from '@/components/Result'
import { GuessChoice } from '@/lib/quizSession'
import { readError } from '@/lib/readError'

type Question = { id: string; question: string; options: string[] }

type QuizState =
  | { step: 'name_prompt' }
  | { step: 'self_rating' }
  | {
      step: 'questions'
      guessChoice: GuessChoice
      questions: Question[]
      current: number
      answers: (number | null)[]
      transitioning: boolean
      transitionMessage: string
    }
  | {
      step: 'result'
      guessChoice: GuessChoice
      correctCount: number
      wrongCount: number
      totalQuestions: number
      scorePercent: number
      durationSeconds: number
      playerName: string
    }

const BETWEEN_QUESTION_MESSAGES = [
  'Locking in your answer...',
  'Fahad is watching you.',
  'Checking the friendship records...',
  'Your confidence has been noted.',
  'Loading the next question, no spoilers.',
  'Breathe in. It is only a quiz.',
  'Warming up the next one...',
  'Consulting my diary...',
  'No cheating. I can tell.',
  'Dusting off the next question...',
  'Almost there, stay sharp.',
  'Fetching something about me...',
]

const SELF_RATINGS: Array<{ label: string; value: GuessChoice; desc: string }> = [
  { label: 'Just a little', value: 'little', desc: 'We say hi in passing' },
  { label: 'Pretty well', value: 'pretty_well', desc: 'Good casual friends' },
  { label: 'Almost everything', value: 'almost_everything', desc: 'Close inner circle' },
  { label: 'I know you inside out!', value: 'inside_out', desc: 'Best friend status' },
]

export default function QuizPage() {
  const router = useRouter()
  const [currentUser, setCurrentUser] = useState<{ id: string; name?: string } | null>(null)
  const [state, setState] = useState<QuizState>({ step: 'name_prompt' })
  const [nameInput, setNameInput] = useState('')
  const [nameError, setNameError] = useState('')
  const [nameLoading, setNameLoading] = useState(false)
  const [selectedGuess, setSelectedGuess] = useState<GuessChoice | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [lastMessageIndex, setLastMessageIndex] = useState<number>(-1)
  const transitionTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (transitionTimeoutRef.current) {
        clearTimeout(transitionTimeoutRef.current)
      }
    }
  }, [])

  // Verify authentication on mount and check if user has name
  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch('/api/users/me', { credentials: 'include' })
        if (!res.ok) {
          router.replace('/auth')
          return
        }
        const data = await res.json()
        if (data && data.user) {
          setCurrentUser(data.user)
          if (typeof data.user.name === 'string' && data.user.name.trim()) {
            setNameInput(data.user.name.trim())
          }
        } else {
          router.replace('/auth')
        }
      } catch {
        router.replace('/auth')
      }
    }
    checkAuth()
  }, [router])

  const handleSaveName = useCallback(async () => {
    setNameError('')
    const trimmed = nameInput.trim()
    if (trimmed.length < 2 || trimmed.length > 24) {
      setNameError('Name must be between 2 and 24 characters.')
      return
    }

    if (!currentUser?.id) {
      setNameError('User session expired. Please log in again.')
      return
    }

    const existingName = (currentUser?.name || '').trim()
    if (trimmed === existingName) {
      setState({ step: 'self_rating' })
      return
    }

    setNameLoading(true)
    try {
      const res = await fetch(`/api/users/${currentUser.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ name: trimmed }),
      })
      if (!res.ok) {
        throw new Error(await readError(res, 'Failed to update name'))
      }
      setCurrentUser((prev) => (prev ? { ...prev, name: trimmed } : null))
      setState({ step: 'self_rating' })
    } catch (err: unknown) {
      setNameError(err instanceof Error ? err.message : 'Failed to update name')
    } finally {
      setNameLoading(false)
    }
  }, [nameInput, currentUser])

  const handleSelfRatingNext = useCallback(async () => {
    if (!selectedGuess || loading) return
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/quiz/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ guessChoice: selectedGuess }),
      })
      if (res.status === 401) {
        router.push('/auth')
        return
      }
      if (!res.ok) {
        throw new Error(await readError(res, 'Failed to start quiz'))
      }
      const data = await res.json()
      setState({
        step: 'questions',
        guessChoice: selectedGuess,
        questions: data.questions,
        current: 0,
        answers: new Array(data.questions.length).fill(null),
        transitioning: false,
        transitionMessage: '',
      })
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to start quiz')
    } finally {
      setLoading(false)
    }
  }, [selectedGuess, loading, router])

  const handleSelectOption = useCallback(
    (index: number) => {
      if (state.step !== 'questions') return
      const answers = [...state.answers]
      answers[state.current] = index
      setState({ ...state, answers })
    },
    [state]
  )

  const handleNextQuestion = useCallback(async () => {
    if (state.step !== 'questions' || state.transitioning || loading) return
    const { current, questions, answers, guessChoice } = state

    if (current < questions.length - 1) {
      let nextIdx = Math.floor(Math.random() * BETWEEN_QUESTION_MESSAGES.length)
      if (nextIdx === lastMessageIndex) {
        nextIdx = (nextIdx + 1) % BETWEEN_QUESTION_MESSAGES.length
      }
      setLastMessageIndex(nextIdx)
      const randomMsg = BETWEEN_QUESTION_MESSAGES[nextIdx]

      setState({ ...state, transitioning: true, transitionMessage: randomMsg })

      transitionTimeoutRef.current = setTimeout(() => {
        transitionTimeoutRef.current = null
        setState((prev) => {
          if (prev.step !== 'questions') return prev
          return {
            ...prev,
            current: prev.current + 1,
            transitioning: false,
            transitionMessage: '',
          }
        })
      }, 1800)
      return
    }

    // Final question: submit immediately without delay
    setLoading(true)
    setError('')
    try {
      const payloadAnswers = questions.map((q, idx) => ({
        questionId: q.id,
        selectedIndex: answers[idx] ?? 0,
      }))

      const res = await fetch('/api/quiz/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          guessChoice,
          answers: payloadAnswers,
        }),
      })

      if (res.status === 401) {
        router.push('/')
        return
      }

      if (!res.ok) {
        throw new Error(await readError(res, 'Failed to submit quiz'))
      }

      const result = await res.json()
      setState({
        step: 'result',
        guessChoice,
        correctCount: result.correctCount,
        wrongCount: result.wrongCount,
        totalQuestions: result.totalQuestions,
        scorePercent: result.scorePercent,
        durationSeconds: result.durationSeconds,
        playerName: result.playerName || currentUser?.name || 'Player',
      })
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Submission failed')
    } finally {
      setLoading(false)
    }
  }, [state, lastMessageIndex, currentUser, router])

  const handleRetry = useCallback(() => {
    setSelectedGuess(null)
    setState({ step: 'name_prompt' })
  }, [])

  const trimmedName = nameInput.trim()
  const isNameValid = trimmedName.length >= 2 && trimmedName.length <= 24

  return (
    <main
      style={{
        minHeight: '100dvh',
        height: state.step === 'result' ? '100dvh' : undefined,
        overflow: state.step === 'result' ? 'hidden' : undefined,
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: state.step === 'result' ? 0 : 'clamp(16px, 3vh, 32px) 1rem',
        boxSizing: 'border-box',
        backgroundColor: 'var(--bg)',
        color: 'var(--text)',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '640px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          position: 'relative',
          zIndex: 2,
        }}
      >
        {error && (
          <div
            style={{
              width: '100%',
              backgroundColor: 'rgba(239, 68, 68, 0.08)',
              border: '1px solid rgba(239, 68, 68, 0.25)',
              borderRadius: '16px',
              padding: '0.85rem 1.25rem',
              color: '#DC2626',
              fontSize: '0.95rem',
              fontWeight: 600,
              marginBottom: '1.75rem',
              textAlign: 'center',
            }}
          >
            {error}
          </div>
        )}

        {/* STEP: NAME PROMPT */}
        {state.step === 'name_prompt' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            style={{
              width: '100%',
              backgroundColor: 'var(--card)',
              border: '1px solid var(--border)',
              borderRadius: '24px',
              padding: '3rem 2rem',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              boxShadow: '0 20px 45px rgba(122, 12, 46, 0.08)',
            }}
          >
            <h1
              style={{
                fontSize: 'clamp(2rem, 5vw, 2.75rem)',
                fontWeight: 800,
                color: 'var(--text)',
                lineHeight: 1.2,
                letterSpacing: '-0.02em',
                marginBottom: '0.75rem',
              }}
            >
              What Should We <span style={{ color: 'var(--primary)' }}>Call</span> You?
            </h1>

            <p
              style={{
                fontSize: '1rem',
                color: 'var(--muted)',
                marginBottom: '2rem',
                maxWidth: '440px',
              }}
            >
              Your name will appear on the global leaderboard and results.
            </p>

            {nameError && (
              <div
                style={{
                  width: '100%',
                  maxWidth: '420px',
                  backgroundColor: 'rgba(239, 68, 68, 0.08)',
                  border: '1px solid rgba(239, 68, 68, 0.25)',
                  borderRadius: '12px',
                  padding: '0.65rem 1rem',
                  color: '#DC2626',
                  fontSize: '0.9rem',
                  fontWeight: 600,
                  marginBottom: '1.25rem',
                }}
              >
                {nameError}
              </div>
            )}

            <div style={{ width: '100%', maxWidth: '420px', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSaveName()
                }}
                placeholder="Enter your name (2-24 chars)"
                maxLength={24}
                style={{
                  width: '100%',
                  minHeight: '52px',
                  padding: '0.85rem 1.25rem',
                  fontSize: '1.05rem',
                  color: 'var(--text)',
                  backgroundColor: 'var(--card-2)',
                  border: '1px solid var(--border)',
                  borderRadius: '14px',
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />

              <motion.button
                type="button"
                onClick={handleSaveName}
                disabled={nameLoading || !isNameValid}
                whileHover={
                  !nameLoading && isNameValid
                    ? { scale: 1.01, boxShadow: '0 8px 24px rgba(163, 18, 63, 0.35)' }
                    : {}
                }
                whileTap={!nameLoading && isNameValid ? { scale: 0.99 } : {}}
                style={{
                  width: '100%',
                  minHeight: '54px',
                  backgroundColor:
                    !nameLoading && isNameValid ? 'var(--primary)' : 'rgba(163, 18, 63, 0.2)',
                  color: !nameLoading && isNameValid ? '#FFFFFF' : 'var(--muted)',
                  border: 'none',
                  borderRadius: '9999px',
                  fontSize: '1.05rem',
                  fontWeight: 700,
                  cursor: nameLoading || !isNameValid ? 'not-allowed' : 'pointer',
                  boxShadow:
                    !nameLoading && isNameValid ? '0 4px 18px rgba(163, 18, 63, 0.25)' : 'none',
                }}
              >
                {nameLoading ? 'Saving...' : 'Continue'}
              </motion.button>
            </div>
          </motion.div>
        )}

        {/* STEP 2: SELF-RATING STEP */}
        {state.step === 'self_rating' && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.3 }}
            style={{
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <h1
              style={{
                fontSize: 'clamp(1.85rem, 4.5vw, 2.5rem)',
                fontWeight: 800,
                color: 'var(--text)',
                textAlign: 'center',
                lineHeight: 1.25,
                letterSpacing: '-0.02em',
                marginBottom: '2rem',
              }}
            >
              How well do you <span style={{ color: 'var(--primary)' }}>think</span> you know me?
            </h1>

            <div
              style={{
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem',
                marginBottom: '2rem',
              }}
            >
              {SELF_RATINGS.map((item) => {
                const isSelected = selectedGuess === item.value
                return (
                  <motion.button
                    key={item.value}
                    type="button"
                    onClick={() => setSelectedGuess(item.value)}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    style={{
                      width: '100%',
                      minHeight: '68px',
                      padding: '1.15rem 1.5rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      backgroundColor: isSelected ? 'var(--primary)' : 'var(--card)',
                      color: isSelected ? '#FFFFFF' : 'var(--text)',
                      border: isSelected ? '1px solid var(--primary)' : '1px solid var(--border)',
                      borderRadius: '9999px',
                      boxShadow: isSelected
                        ? '0 6px 18px rgba(163, 18, 63, 0.25)'
                        : '0 4px 16px rgba(122, 12, 46, 0.04)',
                      cursor: 'pointer',
                      textAlign: 'left',
                      boxSizing: 'border-box',
                      transition: 'all 0.2s ease',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.2rem' }}>
                        {item.label}
                      </div>
                      <div
                        style={{
                          fontSize: '0.85rem',
                          color: isSelected ? 'rgba(255, 255, 255, 0.85)' : 'var(--muted)',
                        }}
                      >
                        {item.desc}
                      </div>
                    </div>
                    {isSelected && (
                      <span
                        style={{
                          width: '28px',
                          height: '28px',
                          borderRadius: '50%',
                          backgroundColor: '#FFFFFF',
                          color: 'var(--primary)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '0.95rem',
                          fontWeight: 900,
                        }}
                      >
                        ✓
                      </span>
                    )}
                  </motion.button>
                )
              })}
            </div>

            <motion.button
              type="button"
              onClick={handleSelfRatingNext}
              disabled={!selectedGuess || loading}
              whileHover={selectedGuess && !loading ? { scale: 1.01, boxShadow: '0 8px 24px rgba(163, 18, 63, 0.35)' } : {}}
              whileTap={selectedGuess && !loading ? { scale: 0.99 } : {}}
              style={{
                width: '100%',
                maxWidth: '380px',
                minHeight: '54px',
                backgroundColor: selectedGuess && !loading ? 'var(--primary)' : 'rgba(163, 18, 63, 0.2)',
                color: selectedGuess && !loading ? '#FFFFFF' : 'var(--muted)',
                border: 'none',
                borderRadius: '9999px',
                fontSize: '1.1rem',
                fontWeight: 700,
                cursor: selectedGuess && !loading ? 'pointer' : 'not-allowed',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: selectedGuess && !loading ? '0 4px 18px rgba(163, 18, 63, 0.25)' : 'none',
                transition: 'all 0.2s ease',
              }}
            >
              {loading ? 'Starting...' : 'Start Quiz'}
            </motion.button>
          </motion.div>
        )}

        {/* STEP 4: QUESTIONS & INTER-QUESTION ROTATING MESSAGE */}
        {state.step === 'questions' && (
          <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <AnimatePresence mode="wait">
              {state.transitioning ? (
                <motion.div
                  key="inter-question-msg"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.3 }}
                  style={{
                    minHeight: '380px',
                    width: '100%',
                    backgroundColor: 'var(--card)',
                    border: '1px solid var(--border)',
                    borderRadius: '24px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textAlign: 'center',
                    padding: '3rem 2rem',
                    boxShadow: '0 20px 45px rgba(122, 12, 46, 0.08)',
                  }}
                >
                  <div
                    style={{
                      width: '60px',
                      height: '60px',
                      borderRadius: '50%',
                      backgroundColor: 'var(--card-2)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginBottom: '1.5rem',
                      color: 'var(--primary)',
                    }}
                  >
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <circle cx="12" cy="12" r="10" />
                      <line x1="12" y1="6" x2="12" y2="12" />
                      <line x1="12" y1="12" x2="16" y2="14" />
                    </svg>
                  </div>
                  <p
                    style={{
                      fontSize: 'clamp(1.5rem, 4vw, 2.1rem)',
                      fontWeight: 800,
                      color: 'var(--text)',
                      lineHeight: 1.35,
                      maxWidth: '520px',
                    }}
                  >
                    {state.transitionMessage}
                  </p>
                </motion.div>
              ) : (
                <motion.div
                  key={`q-${state.current}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  style={{ width: '100%' }}
                >
                  <QuestionCard
                    question={state.questions[state.current]}
                    questionNumber={state.current + 1}
                    total={state.questions.length}
                    selectedIndex={state.answers[state.current]}
                    onSelect={handleSelectOption}
                  />

                  {/* Next Question / Submit Button */}
                  <div
                    style={{
                      marginTop: '2.5rem',
                      width: '100%',
                      display: 'flex',
                      justifyContent: 'center',
                    }}
                  >
                    <motion.button
                      type="button"
                      disabled={state.answers[state.current] === null || loading}
                      onClick={handleNextQuestion}
                      whileHover={
                        state.answers[state.current] !== null && !loading
                          ? { scale: 1.02, boxShadow: '0 8px 24px rgba(163, 18, 63, 0.35)' }
                          : {}
                      }
                      whileTap={
                        state.answers[state.current] !== null && !loading
                          ? { scale: 0.98 }
                          : {}
                      }
                      style={{
                        width: '100%',
                        maxWidth: '380px',
                        minHeight: '54px',
                        backgroundColor:
                          state.answers[state.current] !== null ? 'var(--primary)' : 'rgba(163, 18, 63, 0.2)',
                        color:
                          state.answers[state.current] !== null ? '#FFFFFF' : 'var(--muted)',
                        border: 'none',
                        borderRadius: '9999px',
                        fontSize: '1.1rem',
                        fontWeight: 700,
                        cursor:
                          state.answers[state.current] !== null && !loading
                            ? 'pointer'
                            : 'not-allowed',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow:
                          state.answers[state.current] !== null
                            ? '0 4px 18px rgba(163, 18, 63, 0.25)'
                            : 'none',
                        transition: 'all 0.2s ease',
                      }}
                    >
                      {loading
                        ? 'Calculating...'
                        : state.current === state.questions.length - 1
                        ? 'Submit Quiz'
                        : 'Next Question'}
                    </motion.button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* STEP 5: RESULTS SCREEN */}
        {state.step === 'result' && (
          <Result
            totalQuestions={state.totalQuestions}
            correctCount={state.correctCount}
            wrongCount={state.wrongCount}
            scorePercent={state.scorePercent}
            guessChoice={state.guessChoice}
            playerName={state.playerName}
            onRetry={handleRetry}
          />
        )}
      </div>
    </main>
  )
}
