'use client'

import { useState, useCallback, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import QuestionCard from '@/components/QuestionCard'
import Result from '@/components/Result'
import { GuessChoice } from '@/lib/quizSession'

type Level = 'easy' | 'medium' | 'hard'
type Question = { id: string; question: string; options: string[] }

type QuizState =
  | { step: 'name_prompt' }
  | { step: 'welcome' }
  | { step: 'self_rating' }
  | { step: 'level'; guessChoice: GuessChoice }
  | {
      step: 'questions'
      guessChoice: GuessChoice
      level: Level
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

const FUNNY_MESSAGES = [
  'Consulting the crystal ball...',
  'Analyzing your thought patterns...',
  'Checking if you were actually paying attention...',
  'Cross-referencing friendship archives...',
  'Calculating how well you pretend to know me...',
  'Decrypting the truth...',
  'Crunching the numbers on our bond...',
  'Looking for any lucky guesses...',
  'Evaluating psychic connection...',
  'Preparing the next moment of truth...',
  'Double-checking the answer key...',
  'Checking memory logs for suspicious activity...',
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
  const [state, setState] = useState<QuizState>({ step: 'welcome' })
  const [nameInput, setNameInput] = useState('')
  const [nameError, setNameError] = useState('')
  const [nameLoading, setNameLoading] = useState(false)
  const [selectedGuess, setSelectedGuess] = useState<GuessChoice | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [lastMessageIndex, setLastMessageIndex] = useState<number>(-1)

  // Verify authentication on mount and check if user has name
  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch('/api/users/me', { credentials: 'include' })
        if (!res.ok) {
          router.replace('/')
          return
        }
        const data = await res.json()
        if (data && data.user) {
          setCurrentUser(data.user)
          if (!data.user.name || typeof data.user.name !== 'string' || !data.user.name.trim()) {
            setState({ step: 'name_prompt' })
          }
        } else {
          router.replace('/')
        }
      } catch {
        router.replace('/')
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

    setNameLoading(true)
    try {
      const res = await fetch(`/api/users/${currentUser.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ name: trimmed }),
      })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data?.errors?.[0]?.message || 'Failed to update name')
      }
      setCurrentUser((prev) => (prev ? { ...prev, name: trimmed } : null))
      setState({ step: 'welcome' })
    } catch (err: unknown) {
      setNameError(err instanceof Error ? err.message : 'Failed to update name')
    } finally {
      setNameLoading(false)
    }
  }, [nameInput, currentUser])

  const handleStartPlay = useCallback(() => {
    setState({ step: 'self_rating' })
  }, [])

  const handleSelfRatingNext = useCallback(() => {
    if (!selectedGuess) return
    setState({ step: 'level', guessChoice: selectedGuess })
  }, [selectedGuess])

  const handleLevelSelect = useCallback(
    async (level: Level, guessChoice: GuessChoice) => {
      setLoading(true)
      setError('')
      try {
        const res = await fetch('/api/quiz/start', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ level, guessChoice }),
        })
        if (res.status === 401) {
          router.push('/')
          return
        }
        if (!res.ok) {
          const data = await res.json()
          throw new Error(data?.error || 'Failed to start quiz')
        }
        const data = await res.json()
        setState({
          step: 'questions',
          guessChoice,
          level,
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
    },
    [router]
  )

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
    if (state.step !== 'questions') return
    const { current, questions, answers, level, guessChoice } = state

    if (current < questions.length - 1) {
      // Pick random funny message without repeating consecutively
      let nextIdx = Math.floor(Math.random() * FUNNY_MESSAGES.length)
      if (nextIdx === lastMessageIndex) {
        nextIdx = (nextIdx + 1) % FUNNY_MESSAGES.length
      }
      setLastMessageIndex(nextIdx)
      const randomMsg = FUNNY_MESSAGES[nextIdx]

      setState({ ...state, transitioning: true, transitionMessage: randomMsg })

      // Show message for 1800ms
      setTimeout(() => {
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

    // Final question: submit immediately with no transition delay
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
          level,
          guessChoice,
          answers: payloadAnswers,
        }),
      })

      if (res.status === 401) {
        router.push('/')
        return
      }

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data?.error || 'Failed to submit quiz')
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
    setState({ step: 'welcome' })
  }, [])

  return (
    <main
      style={{
        minHeight: '100vh',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem 1.5rem',
        boxSizing: 'border-box',
        backgroundColor: 'var(--bg)',
        color: 'var(--ink)',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '640px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        {error && (
          <div
            style={{
              width: '100%',
              backgroundColor: 'var(--surface)',
              border: '2px solid var(--ink)',
              padding: '0.85rem 1.25rem',
              color: 'var(--ink)',
              fontSize: '0.95rem',
              fontWeight: 800,
              marginBottom: '1.5rem',
              boxShadow: '3px 3px 0 var(--ink)',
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
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
            }}
          >
            <div
              style={{
                display: 'inline-block',
                backgroundColor: 'var(--surface)',
                border: '2px solid var(--ink)',
                boxShadow: '2px 2px 0 var(--ink)',
                padding: '0.2rem 0.65rem',
                fontSize: '0.75rem',
                fontWeight: 900,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: 'var(--ink)',
                marginBottom: '1rem',
                transform: 'rotate(-2deg)',
              }}
            >
              One Quick Thing
            </div>

            <h1
              style={{
                fontSize: 'clamp(2rem, 5vw, 3rem)',
                fontWeight: 900,
                color: 'var(--ink)',
                lineHeight: 1.15,
                letterSpacing: '-0.02em',
                marginBottom: '0.75rem',
              }}
            >
              What should we call you?
            </h1>

            <p
              style={{
                fontSize: '1.125rem',
                color: 'var(--ink)',
                opacity: 0.85,
                marginBottom: '2rem',
                maxWidth: '480px',
              }}
            >
              Your name will appear on your results and the global leaderboard.
            </p>

            {nameError && (
              <div
                style={{
                  width: '100%',
                  maxWidth: '440px',
                  backgroundColor: 'var(--surface)',
                  border: '2px solid var(--ink)',
                  boxShadow: '2px 2px 0 var(--ink)',
                  padding: '0.65rem 1rem',
                  color: 'var(--ink)',
                  fontSize: '0.9rem',
                  fontWeight: 800,
                  marginBottom: '1.25rem',
                }}
              >
                {nameError}
              </div>
            )}

            <div style={{ width: '100%', maxWidth: '440px', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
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
                  minHeight: '56px',
                  padding: '0.85rem 1.25rem',
                  fontSize: '1.15rem',
                  fontWeight: 700,
                  color: 'var(--ink)',
                  backgroundColor: 'var(--bg)',
                  border: '2px solid var(--ink)',
                  boxShadow: '3px 3px 0 var(--ink)',
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />

              <motion.button
                type="button"
                onClick={handleSaveName}
                disabled={nameLoading}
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
                  cursor: nameLoading ? 'not-allowed' : 'pointer',
                  transition: 'transform 0.1s, box-shadow 0.1s',
                }}
              >
                {nameLoading ? 'Saving...' : 'Continue'}
              </motion.button>
            </div>
          </motion.div>
        )}

        {/* STEP 1: WELCOME SCREEN */}
        {state.step === 'welcome' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            style={{
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
            }}
          >
            <div
              style={{
                display: 'inline-block',
                backgroundColor: 'var(--surface)',
                border: '2px solid var(--ink)',
                boxShadow: '2px 2px 0 var(--ink)',
                padding: '0.2rem 0.65rem',
                fontSize: '0.75rem',
                fontWeight: 900,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: 'var(--ink)',
                marginBottom: '1rem',
                transform: 'rotate(-2deg)',
              }}
            >
              The Friendship Challenge
            </div>

            <h1
              style={{
                fontSize: 'clamp(2.5rem, 6vw, 3.75rem)',
                fontWeight: 900,
                color: 'var(--ink)',
                lineHeight: 1.1,
                letterSpacing: '-0.02em',
                marginBottom: '1.25rem',
              }}
            >
              Think You Know Me?
            </h1>

            <p
              style={{
                fontSize: 'clamp(1.1rem, 2.5vw, 1.35rem)',
                color: 'var(--ink)',
                opacity: 0.85,
                lineHeight: 1.5,
                marginBottom: '3rem',
                maxWidth: '480px',
              }}
            >
              Let&apos;s find out how well you actually know me! Test your knowledge and see where you rank.
            </p>

            <motion.button
              type="button"
              onClick={handleStartPlay}
              whileHover={{ x: -2, y: -2, boxShadow: '6px 6px 0 var(--ink)' }}
              whileTap={{ x: 2, y: 2, boxShadow: '2px 2px 0 var(--ink)' }}
              style={{
                width: '100%',
                maxWidth: '420px',
                minHeight: '60px',
                backgroundColor: 'var(--primary)',
                color: 'var(--ink)',
                border: '2px solid var(--ink)',
                boxShadow: '4px 4px 0 var(--ink)',
                fontSize: '1.25rem',
                fontWeight: 900,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'transform 0.1s, box-shadow 0.1s',
              }}
            >
              Let&apos;s Play
            </motion.button>

            <Link
              href="/leaderboard"
              style={{
                marginTop: '1.5rem',
                fontSize: '0.95rem',
                fontWeight: 800,
                color: 'var(--ink)',
                textDecoration: 'underline',
              }}
            >
              View Leaderboard
            </Link>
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
                fontSize: 'clamp(1.85rem, 4.5vw, 2.75rem)',
                fontWeight: 900,
                color: 'var(--ink)',
                textAlign: 'center',
                lineHeight: 1.2,
                letterSpacing: '-0.02em',
                marginBottom: '2.5rem',
              }}
            >
              How well do you think you know me?
            </h1>

            <div
              style={{
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem',
                marginBottom: '2.5rem',
              }}
            >
              {SELF_RATINGS.map((item) => {
                const isSelected = selectedGuess === item.value
                return (
                  <motion.button
                    key={item.value}
                    type="button"
                    onClick={() => setSelectedGuess(item.value)}
                    whileHover={{ x: -2, y: -2, boxShadow: '6px 6px 0 var(--ink)' }}
                    whileTap={{ x: 2, y: 2, boxShadow: '2px 2px 0 var(--ink)' }}
                    style={{
                      width: '100%',
                      minHeight: '64px',
                      padding: '1.25rem 1.5rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      backgroundColor: isSelected ? 'var(--ink)' : 'var(--bg)',
                      color: isSelected ? 'var(--bg)' : 'var(--ink)',
                      border: '2px solid var(--ink)',
                      boxShadow: '4px 4px 0 var(--ink)',
                      cursor: 'pointer',
                      textAlign: 'left',
                      boxSizing: 'border-box',
                      transition: 'background-color 0.15s, color 0.15s, transform 0.1s, box-shadow 0.1s',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '1.2rem', fontWeight: 900, marginBottom: '0.2rem' }}>
                        {item.label}
                      </div>
                      <div
                        style={{
                          fontSize: '0.85rem',
                          fontWeight: 600,
                          opacity: isSelected ? 0.9 : 0.7,
                        }}
                      >
                        {item.desc}
                      </div>
                    </div>
                    {isSelected && (
                      <span style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--bg)' }}>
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
              disabled={!selectedGuess}
              whileHover={selectedGuess ? { x: -2, y: -2, boxShadow: '6px 6px 0 var(--ink)' } : {}}
              whileTap={selectedGuess ? { x: 2, y: 2, boxShadow: '2px 2px 0 var(--ink)' } : {}}
              style={{
                width: '100%',
                maxWidth: '420px',
                minHeight: '56px',
                backgroundColor: selectedGuess ? 'var(--primary)' : '#e5e0d4',
                color: selectedGuess ? 'var(--ink)' : '#88847b',
                border: '2px solid var(--ink)',
                boxShadow: selectedGuess ? '4px 4px 0 var(--ink)' : '2px 2px 0 var(--ink)',
                fontSize: '1.125rem',
                fontWeight: 900,
                cursor: selectedGuess ? 'pointer' : 'not-allowed',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'background-color 0.15s, color 0.15s, transform 0.1s, box-shadow 0.1s',
              }}
            >
              Next
            </motion.button>
          </motion.div>
        )}

        {/* STEP 3: DIFFICULTY LEVEL SELECTION */}
        {state.step === 'level' && (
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
                fontSize: 'clamp(2rem, 5vw, 3rem)',
                fontWeight: 900,
                color: 'var(--ink)',
                textAlign: 'center',
                lineHeight: 1.15,
                letterSpacing: '-0.02em',
                marginBottom: '2.5rem',
              }}
            >
              Choose Difficulty
            </h1>

            <div
              style={{
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                gap: '1.25rem',
                maxWidth: '480px',
              }}
            >
              {/* Easy Card: accent --surface */}
              <motion.button
                type="button"
                disabled={loading}
                onClick={() => handleLevelSelect('easy', state.guessChoice)}
                whileHover={{ x: -2, y: -2, boxShadow: '6px 6px 0 var(--ink)' }}
                whileTap={{ x: 2, y: 2, boxShadow: '2px 2px 0 var(--ink)' }}
                style={{
                  width: '100%',
                  padding: '1.5rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1.25rem',
                  backgroundColor: 'var(--bg)',
                  border: '2px solid var(--ink)',
                  boxShadow: '4px 4px 0 var(--ink)',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  textAlign: 'left',
                  boxSizing: 'border-box',
                  transition: 'transform 0.1s, box-shadow 0.1s',
                }}
              >
                <div
                  style={{
                    width: '54px',
                    height: '54px',
                    border: '2px solid var(--ink)',
                    backgroundColor: 'var(--surface)',
                    boxShadow: '2px 2px 0 var(--ink)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--ink)" strokeWidth="2.5">
                    <circle cx="12" cy="12" r="10" />
                    <path d="M8 12l2 2 4-4" />
                  </svg>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                    <span style={{ fontSize: '1.35rem', fontWeight: 900, color: 'var(--ink)' }}>Easy</span>
                    <span
                      style={{
                        fontSize: '0.75rem',
                        fontWeight: 900,
                        backgroundColor: 'var(--surface)',
                        color: 'var(--ink)',
                        border: '1px solid var(--ink)',
                        padding: '0.1rem 0.4rem',
                      }}
                    >
                      10 QUESTIONS
                    </span>
                  </div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--ink)', opacity: 0.8 }}>
                    Quick and casual. Essential highlights of my life.
                  </div>
                </div>
              </motion.button>

              {/* Medium Card: accent --secondary */}
              <motion.button
                type="button"
                disabled={loading}
                onClick={() => handleLevelSelect('medium', state.guessChoice)}
                whileHover={{ x: -2, y: -2, boxShadow: '6px 6px 0 var(--ink)' }}
                whileTap={{ x: 2, y: 2, boxShadow: '2px 2px 0 var(--ink)' }}
                style={{
                  width: '100%',
                  padding: '1.5rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1.25rem',
                  backgroundColor: 'var(--bg)',
                  border: '2px solid var(--ink)',
                  boxShadow: '4px 4px 0 var(--ink)',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  textAlign: 'left',
                  boxSizing: 'border-box',
                  transition: 'transform 0.1s, box-shadow 0.1s',
                }}
              >
                <div
                  style={{
                    width: '54px',
                    height: '54px',
                    border: '2px solid var(--ink)',
                    backgroundColor: 'var(--secondary)',
                    boxShadow: '2px 2px 0 var(--ink)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--ink)" strokeWidth="2.5">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                  </svg>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                    <span style={{ fontSize: '1.35rem', fontWeight: 900, color: 'var(--ink)' }}>Medium</span>
                    <span
                      style={{
                        fontSize: '0.75rem',
                        fontWeight: 900,
                        backgroundColor: 'var(--secondary)',
                        color: 'var(--ink)',
                        border: '1px solid var(--ink)',
                        padding: '0.1rem 0.4rem',
                      }}
                    >
                      15 QUESTIONS
                    </span>
                  </div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--ink)', opacity: 0.8 }}>
                    For genuine friends. Digs a bit deeper.
                  </div>
                </div>
              </motion.button>

              {/* Hard Card: accent --primary */}
              <motion.button
                type="button"
                disabled={loading}
                onClick={() => handleLevelSelect('hard', state.guessChoice)}
                whileHover={{ x: -2, y: -2, boxShadow: '6px 6px 0 var(--ink)' }}
                whileTap={{ x: 2, y: 2, boxShadow: '2px 2px 0 var(--ink)' }}
                style={{
                  width: '100%',
                  padding: '1.5rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1.25rem',
                  backgroundColor: 'var(--bg)',
                  border: '2px solid var(--ink)',
                  boxShadow: '4px 4px 0 var(--ink)',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  textAlign: 'left',
                  boxSizing: 'border-box',
                  transition: 'transform 0.1s, box-shadow 0.1s',
                }}
              >
                <div
                  style={{
                    width: '54px',
                    height: '54px',
                    border: '2px solid var(--ink)',
                    backgroundColor: 'var(--primary)',
                    boxShadow: '2px 2px 0 var(--ink)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--ink)" strokeWidth="2.5">
                    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                  </svg>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                    <span style={{ fontSize: '1.35rem', fontWeight: 900, color: 'var(--ink)' }}>Hard</span>
                    <span
                      style={{
                        fontSize: '0.75rem',
                        fontWeight: 900,
                        backgroundColor: 'var(--primary)',
                        color: 'var(--ink)',
                        border: '1px solid var(--ink)',
                        padding: '0.1rem 0.4rem',
                      }}
                    >
                      ALL 20 QUESTIONS
                    </span>
                  </div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--ink)', opacity: 0.8 }}>
                    Full interrogation mode. Only for the inner circle.
                  </div>
                </div>
              </motion.button>
            </div>
          </motion.div>
        )}

        {/* STEP 4: QUESTIONS & INTER-QUESTION ROTATING MESSAGE */}
        {state.step === 'questions' && (
          <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <AnimatePresence mode="wait">
              {state.transitioning ? (
                <motion.div
                  key="inter-question-msg"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.25 }}
                  style={{
                    minHeight: '360px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textAlign: 'center',
                    padding: '2.5rem 1.5rem',
                  }}
                >
                  <div
                    style={{
                      width: '64px',
                      height: '64px',
                      border: '3px solid var(--ink)',
                      backgroundColor: 'var(--surface)',
                      boxShadow: '4px 4px 0 var(--ink)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginBottom: '1.5rem',
                      transform: 'rotate(-4deg)',
                    }}
                  >
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--ink)" strokeWidth="2.5">
                      <circle cx="12" cy="12" r="10" />
                      <line x1="12" y1="6" x2="12" y2="12" />
                      <line x1="12" y1="12" x2="16" y2="14" />
                    </svg>
                  </div>
                  <p
                    style={{
                      fontSize: 'clamp(1.5rem, 4vw, 2.25rem)',
                      fontWeight: 900,
                      color: 'var(--ink)',
                      lineHeight: 1.3,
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
                          ? { x: -2, y: -2, boxShadow: '6px 6px 0 var(--ink)' }
                          : {}
                      }
                      whileTap={
                        state.answers[state.current] !== null && !loading
                          ? { x: 2, y: 2, boxShadow: '2px 2px 0 var(--ink)' }
                          : {}
                      }
                      style={{
                        width: '100%',
                        maxWidth: '420px',
                        minHeight: '56px',
                        backgroundColor:
                          state.answers[state.current] !== null ? 'var(--primary)' : '#e5e0d4',
                        color:
                          state.answers[state.current] !== null ? 'var(--ink)' : '#88847b',
                        border: '2px solid var(--ink)',
                        boxShadow:
                          state.answers[state.current] !== null ? '4px 4px 0 var(--ink)' : '2px 2px 0 var(--ink)',
                        fontSize: '1.125rem',
                        fontWeight: 900,
                        cursor:
                          state.answers[state.current] !== null && !loading
                            ? 'pointer'
                            : 'not-allowed',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition:
                          'background-color 0.15s, color 0.15s, transform 0.1s, box-shadow 0.1s',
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
