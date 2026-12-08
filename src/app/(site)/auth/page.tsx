'use client'

import { useState, useCallback } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { readError } from '@/lib/readError'

type Mode = 'login' | 'signup'

export default function AuthPage() {
  const router = useRouter()

  const [mode, setMode] = useState<Mode>('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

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

    if (!password || password.length < 8) {
      setError('Password must be at least 8 characters.')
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
          throw new Error(await readError(res, 'Sign up failed'))
        }
      }

      const res = await fetch('/api/users/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email: email.trim(), password }),
      })
      if (!res.ok) {
        throw new Error(await readError(res, 'Login failed'))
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

  return (
    <main
      style={{
        minHeight: '100dvh',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'var(--bg)',
        padding: '2rem 1.5rem',
        boxSizing: 'border-box',
      }}
    >
      <Link
        href="/"
        style={{
          marginBottom: '1.5rem',
          padding: '0.55rem 1.2rem',
          border: '1px solid var(--border)',
          borderRadius: '9999px',
          backgroundColor: 'var(--card)',
          color: 'var(--primary)',
          textDecoration: 'none',
          fontSize: '0.9rem',
          fontWeight: 700,
          boxShadow: '0 2px 8px rgba(122, 12, 46, 0.05)',
          zIndex: 2,
        }}
      >
        ← Back
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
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
            <p
              style={{
                fontSize: '0.78rem',
                color: 'var(--muted)',
                marginTop: '0.35rem',
              }}
            >
              At least 8 characters
            </p>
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
            }}
          >
            {loading ? 'Please wait...' : mode === 'login' ? 'Log In' : 'Sign Up'}
          </motion.button>
        </div>
      </motion.div>
    </main>
  )
}
