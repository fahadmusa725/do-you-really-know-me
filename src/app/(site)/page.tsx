'use client'

import { useState, useCallback, useEffect, useRef } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'

type Mode = 'login' | 'signup'
type Phase = 'waiting_images' | 'masked' | 'unmasked' | 'exit' | 'form'

export default function HomePage() {
  const router = useRouter()
  const shouldReduceMotion = useReducedMotion()

  const [phase, setPhase] = useState<Phase>('waiting_images')
  const [maskedLoaded, setMaskedLoaded] = useState(false)
  const [unmaskedLoaded, setUnmaskedLoaded] = useState(false)
  const [hasImageError, setHasImageError] = useState(false)

  // Auth form state
  const [mode, setMode] = useState<Mode>('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // Check if user is already logged in
  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch('/api/users/me', { credentials: 'include' })
        if (res.ok) {
          const data = await res.json()
          if (data && data.user) {
            router.replace('/quiz')
          }
        }
      } catch {
        // Not logged in or network error, proceed normally
      }
    }
    checkAuth()
  }, [router])

  // Handle immediate bypass for reduced-motion or image error
  useEffect(() => {
    if (shouldReduceMotion || hasImageError) {
      setPhase('form')
    }
  }, [shouldReduceMotion, hasImageError])

  // 3s fallback timer if images stall
  useEffect(() => {
    if (phase === 'waiting_images' && !shouldReduceMotion && !hasImageError) {
      const fallbackTimer = setTimeout(() => {
        setPhase('form')
      }, 3000)
      return () => clearTimeout(fallbackTimer)
    }
  }, [phase, shouldReduceMotion, hasImageError])

  // Trigger phase 1: masked once both images are ready
  useEffect(() => {
    if (phase === 'waiting_images' && maskedLoaded && unmaskedLoaded && !shouldReduceMotion && !hasImageError) {
      setPhase('masked')
    }
  }, [phase, maskedLoaded, unmaskedLoaded, shouldReduceMotion, hasImageError])

  // State machine sequence timers
  useEffect(() => {
    if (phase === 'masked') {
      // 1.2s hold on masked
      const t1 = setTimeout(() => {
        setPhase('unmasked')
      }, 1200)
      return () => clearTimeout(t1)
    }

    if (phase === 'unmasked') {
      // 0.9s crossfade + 0.9s hold before starting exit
      const t2 = setTimeout(() => {
        setPhase('exit')
      }, 1800)
      return () => clearTimeout(t2)
    }
  }, [phase])

  const submit = useCallback(async () => {
    setError('')

    if (mode === 'signup') {
      const trimmedName = name.trim()
      if (trimmedName.length < 2 || trimmedName.length > 24) {
        setError('Name must be between 2 and 24 characters.')
        return
      }
    }

    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.')
      return
    }

    if (!password || password.length < 4) {
      setError('Password must be at least 4 characters.')
      return
    }

    setLoading(true)
    try {
      if (mode === 'signup') {
        const res = await fetch('/api/users', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim(),
            password,
          }),
        })
        if (!res.ok) {
          const data = await res.json()
          throw new Error(data?.errors?.[0]?.message || 'Sign up failed')
        }
      }

      const res = await fetch('/api/users/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email: email.trim(), password }),
      })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data?.errors?.[0]?.message || 'Login failed')
      }

      router.push('/quiz')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }, [mode, name, email, password, router])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter') {
        submit()
      }
    },
    [submit]
  )

  const showCharacter = phase === 'waiting_images' || phase === 'masked' || phase === 'unmasked' || phase === 'exit'

  return (
    <main
      style={{
        height: '100vh',
        width: '100vw',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'var(--bg)',
        position: 'relative',
        boxSizing: 'border-box',
        padding: '1.5rem',
      }}
    >
      <AnimatePresence
        mode="wait"
        onExitComplete={() => {
          // Advance strictly via onExitComplete when character finishes exiting
          if (phase === 'exit') {
            setPhase('form')
          }
        }}
      >
        {showCharacter && phase !== 'exit' ? (
          <motion.div
            key="character-loader-box"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.88, y: 16 }}
            transition={{ duration: 0.55, ease: 'easeInOut' }}
            style={{
              position: 'relative',
              width: '100%',
              maxWidth: '380px',
              height: '45vh',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {/* Masked image */}
            <motion.div
              animate={{
                opacity: phase === 'waiting_images' || phase === 'masked' ? 1 : 0,
              }}
              transition={{ duration: 0.9, ease: 'easeInOut' }}
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mixBlendMode: 'multiply',
              }}
            >
              <Image
                src="/images/masked.png"
                alt="Masked character"
                width={360}
                height={360}
                priority
                onLoad={() => setMaskedLoaded(true)}
                onError={() => setHasImageError(true)}
                style={{
                  maxHeight: '100%',
                  width: 'auto',
                  objectFit: 'contain',
                }}
              />
            </motion.div>

            {/* Unmasked image */}
            <motion.div
              animate={{
                opacity: phase === 'unmasked' ? 1 : 0,
                scale: phase === 'unmasked' ? 1.04 : 1,
                y: phase === 'unmasked' ? -8 : 0,
              }}
              transition={{ duration: 0.9, ease: 'easeOut' }}
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mixBlendMode: 'multiply',
              }}
            >
              <Image
                src="/images/unmasked.png"
                alt="Unmasked character"
                width={360}
                height={360}
                priority
                onLoad={() => setUnmaskedLoaded(true)}
                onError={() => setHasImageError(true)}
                style={{
                  maxHeight: '100%',
                  width: 'auto',
                  objectFit: 'contain',
                }}
              />
            </motion.div>
          </motion.div>
        ) : null}

        {phase === 'form' && (
          <motion.div
            key="auth-card"
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            style={{
              width: '100%',
              maxWidth: '440px',
              backgroundColor: 'var(--card)',
              border: '1px solid var(--border)',
              borderRadius: '24px',
              boxShadow: '0 20px 45px rgba(122, 12, 46, 0.08), 0 4px 16px rgba(0, 0, 0, 0.04)',
              padding: '2.5rem 2rem',
              display: 'flex',
              flexDirection: 'column',
              boxSizing: 'border-box',
              position: 'relative',
              zIndex: 2,
            }}
          >
            {/* Title with crimson highlighted word */}
            <h1
              style={{
                fontSize: '2rem',
                fontWeight: 800,
                color: 'var(--text)',
                marginBottom: '0.5rem',
                letterSpacing: '-0.02em',
                textAlign: 'center',
              }}
            >
              Do You Really <span style={{ color: 'var(--primary)' }}>Know</span> Me?
            </h1>
            <p
              style={{
                fontSize: '0.95rem',
                color: 'var(--muted)',
                textAlign: 'center',
                marginBottom: '2rem',
              }}
            >
              Sign in or create an account to start the test.
            </p>

            {/* Login / Sign Up Pill Toggle */}
            <div
              style={{
                display: 'flex',
                position: 'relative',
                backgroundColor: 'var(--card-2)',
                borderRadius: '9999px',
                padding: '4px',
                marginBottom: '2rem',
                border: '1px solid var(--border)',
              }}
            >
              <button
                type="button"
                onClick={() => {
                  setMode('login')
                  setError('')
                }}
                style={{
                  flex: 1,
                  padding: '0.65rem 0',
                  borderRadius: '9999px',
                  background: mode === 'login' ? 'var(--primary)' : 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '0.95rem',
                  fontWeight: 700,
                  color: mode === 'login' ? '#FFFFFF' : 'var(--muted)',
                  boxShadow: mode === 'login' ? '0 4px 14px rgba(163, 18, 63, 0.28)' : 'none',
                  transition: 'all 0.2s ease',
                }}
              >
                Log In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup')
                  setError('')
                }}
                style={{
                  flex: 1,
                  padding: '0.65rem 0',
                  borderRadius: '9999px',
                  background: mode === 'signup' ? 'var(--primary)' : 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '0.95rem',
                  fontWeight: 700,
                  color: mode === 'signup' ? '#FFFFFF' : 'var(--muted)',
                  boxShadow: mode === 'signup' ? '0 4px 14px rgba(163, 18, 63, 0.28)' : 'none',
                  transition: 'all 0.2s ease',
                }}
              >
                Sign Up
              </button>
            </div>

            {/* Error banner */}
            {error && (
              <div
                style={{
                  backgroundColor: 'rgba(239, 68, 68, 0.08)',
                  border: '1px solid rgba(239, 68, 68, 0.25)',
                  borderRadius: '12px',
                  padding: '0.75rem 1rem',
                  color: '#DC2626',
                  fontSize: '0.9rem',
                  fontWeight: 600,
                  marginBottom: '1.25rem',
                }}
              >
                {error}
              </div>
            )}

            {/* Form Fields */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
              {mode === 'signup' && (
                <div>
                  <label
                    htmlFor="name"
                    style={{
                      display: 'block',
                      fontSize: '0.8rem',
                      fontWeight: 700,
                      color: 'var(--muted)',
                      textTransform: 'uppercase',
                      letterSpacing: '0.06em',
                      marginBottom: '0.45rem',
                    }}
                  >
                    Display Name
                  </label>
                  <input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Your name or nickname"
                    maxLength={24}
                    style={{
                      width: '100%',
                      minHeight: '52px',
                      padding: '0.75rem 1.15rem',
                      fontSize: '1rem',
                      color: 'var(--text)',
                      backgroundColor: 'var(--card-2)',
                      border: '1px solid var(--border)',
                      borderRadius: '14px',
                      outline: 'none',
                      boxSizing: 'border-box',
                      transition: 'border-color 0.2s, box-shadow 0.2s',
                    }}
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="email"
                  style={{
                    display: 'block',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    color: 'var(--muted)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                    marginBottom: '0.45rem',
                  }}
                >
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="you@example.com"
                  style={{
                    width: '100%',
                    minHeight: '52px',
                    padding: '0.75rem 1.15rem',
                    fontSize: '1rem',
                    color: 'var(--text)',
                    backgroundColor: 'var(--card-2)',
                    border: '1px solid var(--border)',
                    borderRadius: '14px',
                    outline: 'none',
                    boxSizing: 'border-box',
                    transition: 'border-color 0.2s, box-shadow 0.2s',
                  }}
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  style={{
                    display: 'block',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    color: 'var(--muted)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                    marginBottom: '0.45rem',
                  }}
                >
                  Password
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="••••••••"
                    style={{
                      width: '100%',
                      minHeight: '52px',
                      padding: '0.75rem 3.5rem 0.75rem 1.15rem',
                      fontSize: '1rem',
                      color: 'var(--text)',
                      backgroundColor: 'var(--card-2)',
                      border: '1px solid var(--border)',
                      borderRadius: '14px',
                      outline: 'none',
                      boxSizing: 'border-box',
                      transition: 'border-color 0.2s, box-shadow 0.2s',
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    style={{
                      position: 'absolute',
                      right: '14px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      fontSize: '0.85rem',
                      fontWeight: 700,
                      color: 'var(--primary)',
                    }}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              <motion.button
                type="button"
                onClick={submit}
                disabled={loading}
                whileHover={{ scale: 1.01, boxShadow: '0 8px 24px rgba(163, 18, 63, 0.35)' }}
                whileTap={{ scale: 0.99 }}
                style={{
                  width: '100%',
                  minHeight: '54px',
                  backgroundColor: 'var(--primary)',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '9999px',
                  fontSize: '1.05rem',
                  fontWeight: 700,
                  cursor: loading ? 'not-allowed' : 'pointer',
                  marginTop: '0.85rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 4px 18px rgba(163, 18, 63, 0.25)',
                  transition: 'background-color 0.2s',
                }}
              >
                {loading ? 'Please wait...' : mode === 'login' ? 'Log In' : 'Sign Up'}
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  )
}
