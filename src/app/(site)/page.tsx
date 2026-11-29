'use client'

import { useState, useCallback, useEffect } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'

type Mode = 'login' | 'signup'

export default function HomePage() {
  const router = useRouter()
  const shouldReduceMotion = useReducedMotion()

  // Stages: 'masked' -> 'unmasked' -> 'exiting' -> 'auth'
  const [stage, setStage] = useState<'masked' | 'unmasked' | 'auth'>(
    shouldReduceMotion ? 'auth' : 'masked'
  )
  const [imageError, setImageError] = useState(false)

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

  // Sequence timer: masked for ~1.2s -> unmasked for ~0.9s -> exit to auth
  useEffect(() => {
    if (shouldReduceMotion || imageError) {
      setStage('auth')
      return
    }

    const t1 = setTimeout(() => {
      setStage('unmasked')
    }, 1200)

    const t2 = setTimeout(() => {
      setStage('auth')
    }, 2100)

    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
    }
  }, [shouldReduceMotion, imageError])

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

  const showCharacter = stage === 'masked' || stage === 'unmasked'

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
      <AnimatePresence mode="wait">
        {showCharacter && (
          <motion.div
            key="character-loader"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, y: 15 }}
            transition={{ duration: 0.5, ease: 'easeInOut' }}
            style={{
              position: 'relative',
              width: '100%',
              maxWidth: '360px',
              height: '45vh',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {/* Masked image */}
            <motion.div
              animate={{ opacity: stage === 'masked' ? 1 : 0 }}
              transition={{ duration: 0.5, ease: 'easeInOut' }}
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
                onError={() => setImageError(true)}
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
                opacity: stage === 'unmasked' ? 1 : 0,
                scale: stage === 'unmasked' ? 1.04 : 1,
                y: stage === 'unmasked' ? -6 : 0,
              }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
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
                onError={() => setImageError(true)}
                style={{
                  maxHeight: '100%',
                  width: 'auto',
                  objectFit: 'contain',
                }}
              />
            </motion.div>
          </motion.div>
        )}

        {!showCharacter && (
          <motion.div
            key="auth-card"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            style={{
              width: '100%',
              maxWidth: '440px',
              backgroundColor: 'var(--bg)',
              border: '2px solid var(--ink)',
              boxShadow: '4px 4px 0 var(--ink)',
              padding: '2rem',
              display: 'flex',
              flexDirection: 'column',
              boxSizing: 'border-box',
              position: 'relative',
            }}
          >
            {/* Sticker Badge */}
            <div
              style={{
                position: 'absolute',
                top: '-14px',
                right: '16px',
                backgroundColor: 'var(--surface)',
                color: 'var(--ink)',
                border: '2px solid var(--ink)',
                padding: '0.2rem 0.65rem',
                fontSize: '0.75rem',
                fontWeight: 900,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                transform: 'rotate(2deg)',
                boxShadow: '2px 2px 0 var(--ink)',
              }}
            >
              Official Quiz
            </div>

            {/* Title */}
            <h1
              style={{
                fontSize: '2rem',
                fontWeight: 900,
                color: 'var(--ink)',
                marginBottom: '0.5rem',
                letterSpacing: '-0.02em',
                textAlign: 'center',
              }}
            >
              Do You Really Know Me?
            </h1>
            <p
              style={{
                fontSize: '0.95rem',
                color: 'var(--ink)',
                opacity: 0.8,
                textAlign: 'center',
                marginBottom: '1.75rem',
              }}
            >
              Log in or sign up to put your knowledge to the test.
            </p>

            {/* Login / Sign Up Toggle */}
            <div
              style={{
                display: 'flex',
                position: 'relative',
                borderBottom: '2px solid var(--ink)',
                marginBottom: '1.75rem',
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
                  padding: '0.75rem 0',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '1rem',
                  fontWeight: mode === 'login' ? 900 : 600,
                  color: 'var(--ink)',
                  textAlign: 'center',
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
                  padding: '0.75rem 0',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '1rem',
                  fontWeight: mode === 'signup' ? 900 : 600,
                  color: 'var(--ink)',
                  textAlign: 'center',
                }}
              >
                Sign Up
              </button>
              {/* Animated Underline */}
              <motion.div
                layout
                style={{
                  position: 'absolute',
                  bottom: -2,
                  left: mode === 'login' ? '0%' : '50%',
                  width: '50%',
                  height: '3px',
                  backgroundColor: 'var(--primary)',
                }}
                transition={{ type: 'spring', stiffness: 450, damping: 35 }}
              />
            </div>

            {/* Error banner */}
            {error && (
              <div
                style={{
                  backgroundColor: 'var(--surface)',
                  border: '2px solid var(--ink)',
                  padding: '0.75rem 1rem',
                  color: 'var(--ink)',
                  fontSize: '0.9rem',
                  fontWeight: 700,
                  marginBottom: '1.25rem',
                  boxShadow: '2px 2px 0 var(--ink)',
                }}
              >
                {error}
              </div>
            )}

            {/* Fields container */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {mode === 'signup' && (
                <div>
                  <label
                    htmlFor="name"
                    style={{
                      display: 'block',
                      fontSize: '0.85rem',
                      fontWeight: 800,
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      color: 'var(--ink)',
                      marginBottom: '0.35rem',
                    }}
                  >
                    Name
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
                      padding: '0.75rem 1rem',
                      fontSize: '1.05rem',
                      color: 'var(--ink)',
                      backgroundColor: 'var(--bg)',
                      border: '2px solid var(--ink)',
                      boxShadow: '2px 2px 0 var(--ink)',
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="email"
                  style={{
                    display: 'block',
                    fontSize: '0.85rem',
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    color: 'var(--ink)',
                    marginBottom: '0.35rem',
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
                    padding: '0.75rem 1rem',
                    fontSize: '1.05rem',
                    color: 'var(--ink)',
                    backgroundColor: 'var(--bg)',
                    border: '2px solid var(--ink)',
                    boxShadow: '2px 2px 0 var(--ink)',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  style={{
                    display: 'block',
                    fontSize: '0.85rem',
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    color: 'var(--ink)',
                    marginBottom: '0.35rem',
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
                      padding: '0.75rem 3rem 0.75rem 1rem',
                      fontSize: '1.05rem',
                      color: 'var(--ink)',
                      backgroundColor: 'var(--bg)',
                      border: '2px solid var(--ink)',
                      boxShadow: '2px 2px 0 var(--ink)',
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    style={{
                      position: 'absolute',
                      right: '12px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      fontSize: '0.85rem',
                      fontWeight: 800,
                      color: 'var(--ink)',
                      textDecoration: 'underline',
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
                  cursor: loading ? 'not-allowed' : 'pointer',
                  marginTop: '0.75rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'transform 0.1s, box-shadow 0.1s',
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
