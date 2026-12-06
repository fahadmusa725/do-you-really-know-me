'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'

const LOADER_WORDS = ['Do', 'You', 'Really', 'Know', 'Me?']

export default function HomePage() {
  const router = useRouter()
  const shouldReduceMotion = useReducedMotion()

  const [mounted, setMounted] = useState(false)
  const [showLoader, setShowLoader] = useState(false)
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  useEffect(() => {
    setMounted(true)

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let alreadyShown = false
    try {
      alreadyShown = sessionStorage.getItem('quiz_loader_shown') === '1'
    } catch {
      alreadyShown = true
    }

    if (!alreadyShown && !reducedMotion) {
      setShowLoader(true)

      const finish = () => {
        setShowLoader(false)
        try {
          sessionStorage.setItem('quiz_loader_shown', '1')
        } catch {
          // Ignore storage errors
        }
      }

      const timer = setTimeout(finish, 1600)
      const fallback = setTimeout(finish, 3000)

      return () => {
        clearTimeout(timer)
        clearTimeout(fallback)
      }
    }
  }, [])

  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch('/api/users/me', { credentials: 'include' })
        if (res.ok) {
          const data = await res.json()
          if (data && data.user) {
            setIsLoggedIn(true)
          }
        }
      } catch {
        // Not logged in
      }
    }
    checkAuth()
  }, [])

  const handlePlayClick = () => {
    router.push(isLoggedIn ? '/quiz' : '/auth')
  }

  return (
    <main className="landing-main">
      <style>{`
        .landing-main {
          min-height: 100vh;
          width: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 2rem 1.5rem;
          position: relative;
          box-sizing: border-box;
        }
        @media (min-width: 900px) {
          .landing-main {
            height: 100vh;
            overflow: hidden;
          }
        }
        .landing-grid {
          width: 100%;
          max-width: 1040px;
          display: flex;
          flex-direction: column-reverse;
          align-items: center;
          gap: 2.5rem;
          z-index: 2;
        }
        @media (min-width: 900px) {
          .landing-grid {
            display: grid;
            grid-template-columns: 1.15fr 0.85fr;
            gap: 3rem;
            align-items: center;
          }
        }
        .landing-left {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
        }
        @media (min-width: 900px) {
          .landing-left {
            align-items: flex-start;
            text-align: left;
          }
        }
        .landing-chips {
          display: flex;
          flex-wrap: wrap;
          gap: 0.65rem;
          justify-content: center;
          margin-bottom: 2rem;
        }
        @media (min-width: 900px) {
          .landing-chips {
            justify-content: flex-start;
          }
        }
        .landing-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 1rem;
          justify-content: center;
          width: 100%;
        }
        @media (min-width: 900px) {
          .landing-actions {
            justify-content: flex-start;
          }
        }
      `}</style>

      <AnimatePresence mode="wait">
        {mounted && showLoader ? (
          <motion.div
            key="session-loader"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: 'easeInOut' }}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 50,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '2rem',
              backgroundColor: 'var(--bg)',
            }}
          >
            {/* Rounded white card with pulsing question mark */}
            <motion.div
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
              style={{
                width: '104px',
                height: '104px',
                borderRadius: '26px',
                backgroundColor: 'var(--card)',
                border: '1px solid var(--border)',
                boxShadow: '0 20px 45px rgba(122, 12, 46, 0.12)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1.75rem',
              }}
            >
              <span
                style={{
                  fontSize: '3.5rem',
                  fontWeight: 800,
                  color: 'var(--primary)',
                  lineHeight: 1,
                }}
              >
                ?
              </span>
            </motion.div>

            {/* Words fading in */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center',
                gap: '0.45rem',
                marginBottom: '1.75rem',
              }}
            >
              {LOADER_WORDS.map((word, idx) => (
                <motion.span
                  key={word}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.12, duration: 0.3 }}
                  style={{
                    fontSize: 'clamp(1.35rem, 3.5vw, 1.85rem)',
                    fontWeight: 800,
                    color: word === 'Know' ? 'var(--primary)' : 'var(--text)',
                    letterSpacing: '-0.02em',
                  }}
                >
                  {word}
                </motion.span>
              ))}
            </div>

            {/* Thin crimson progress bar 0 -> 100 */}
            <div
              style={{
                width: '220px',
                height: '5px',
                backgroundColor: 'var(--card-2)',
                borderRadius: '9999px',
                overflow: 'hidden',
              }}
            >
              <motion.div
                initial={{ width: '0%' }}
                animate={{ width: '100%' }}
                transition={{ duration: 1.45, ease: 'easeInOut' }}
                style={{
                  height: '100%',
                  backgroundColor: 'var(--primary)',
                  borderRadius: '9999px',
                }}
              />
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="landing-content"
            initial={shouldReduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4 }}
            className="landing-grid"
          >
            {/* Left column: Copy, Chips, Buttons */}
            <div className="landing-left">
              <motion.h1
                initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.05 }}
                style={{
                  fontSize: 'clamp(2.5rem, 5.5vw, 3.85rem)',
                  fontWeight: 800,
                  color: 'var(--text)',
                  lineHeight: 1.12,
                  letterSpacing: '-0.03em',
                  marginBottom: '1rem',
                }}
              >
                Think You <span style={{ color: 'var(--primary)' }}>Know</span> Me?
              </motion.h1>

              <motion.p
                initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.14 }}
                style={{
                  fontSize: 'clamp(1.05rem, 2.2vw, 1.25rem)',
                  color: 'var(--muted)',
                  lineHeight: 1.6,
                  marginBottom: '1.75rem',
                  maxWidth: '480px',
                }}
              >
                Let&apos;s find out how well you actually know me!
              </motion.p>

              {/* Three small chips */}
              <motion.div
                initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.22 }}
                className="landing-chips"
              >
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.45rem',
                    padding: '0.45rem 0.9rem',
                    backgroundColor: 'var(--card)',
                    border: '1px solid var(--border)',
                    borderRadius: '9999px',
                    fontSize: '0.85rem',
                    fontWeight: 700,
                    color: 'var(--text)',
                    boxShadow: '0 2px 8px rgba(122, 12, 46, 0.04)',
                  }}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2.5">
                    <circle cx="12" cy="12" r="10" />
                    <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                    <line x1="12" y1="17" x2="12.01" y2="17" />
                  </svg>
                  Fun Quiz
                </span>

                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.45rem',
                    padding: '0.45rem 0.9rem',
                    backgroundColor: 'var(--card)',
                    border: '1px solid var(--border)',
                    borderRadius: '9999px',
                    fontSize: '0.85rem',
                    fontWeight: 700,
                    color: 'var(--text)',
                    boxShadow: '0 2px 8px rgba(122, 12, 46, 0.04)',
                  }}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2.5">
                    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                  </svg>
                  See Your Score
                </span>

                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.45rem',
                    padding: '0.45rem 0.9rem',
                    backgroundColor: 'var(--card)',
                    border: '1px solid var(--border)',
                    borderRadius: '9999px',
                    fontSize: '0.85rem',
                    fontWeight: 700,
                    color: 'var(--text)',
                    boxShadow: '0 2px 8px rgba(122, 12, 46, 0.04)',
                  }}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2.5">
                    <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
                    <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
                    <path d="M4 22h16" />
                    <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
                    <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
                    <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
                  </svg>
                  Get on Leaderboard
                </span>
              </motion.div>

              {/* Action buttons */}
              <motion.div
                initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.3 }}
                className="landing-actions"
              >
                <motion.button
                  type="button"
                  onClick={handlePlayClick}
                  whileHover={{ scale: 1.02, boxShadow: '0 8px 24px rgba(163, 18, 63, 0.35)' }}
                  whileTap={{ scale: 0.98 }}
                  style={{
                    minHeight: '54px',
                    padding: '0 2.25rem',
                    backgroundColor: 'var(--primary)',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: '9999px',
                    fontSize: '1.05rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    boxShadow: '0 4px 18px rgba(163, 18, 63, 0.28)',
                  }}
                >
                  Let&apos;s Play
                </motion.button>

                <Link
                  href="/leaderboard"
                  style={{
                    minHeight: '54px',
                    padding: '0 2rem',
                    backgroundColor: 'var(--card)',
                    color: 'var(--primary)',
                    border: '1.5px solid var(--primary)',
                    borderRadius: '9999px',
                    fontSize: '1.05rem',
                    fontWeight: 700,
                    textDecoration: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 4px 14px rgba(122, 12, 46, 0.06)',
                  }}
                >
                  View Leaderboard
                </Link>
              </motion.div>
            </div>

            {/* Right column: Inline SVG illustration */}
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.95 }}
              animate={
                shouldReduceMotion
                  ? { opacity: 1 }
                  : { opacity: 1, scale: 1, y: [0, -10, 0] }
              }
              transition={
                shouldReduceMotion
                  ? { duration: 0.3 }
                  : {
                      opacity: { duration: 0.5, delay: 0.15 },
                      scale: { duration: 0.5, delay: 0.15 },
                      y: { duration: 4.5, repeat: Infinity, ease: 'easeInOut' },
                    }
              }
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '100%',
                maxWidth: '340px',
              }}
            >
              <svg
                viewBox="0 0 320 300"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                style={{ width: '100%', height: 'auto' }}
                aria-hidden="true"
              >
                {/* Soft blush circle backdrop */}
                <circle cx="160" cy="150" r="120" fill="var(--card-2)" />

                {/* White rounded card */}
                <rect
                  x="60"
                  y="60"
                  width="135"
                  height="160"
                  rx="26"
                  fill="#FFFFFF"
                  stroke="rgba(122,12,46,0.12)"
                  strokeWidth="2"
                />
                {/* Large question mark */}
                <path
                  d="M110 112c0-11 9-19 20-19 11 0 19 8 19 18 0 8-5 13-11 17-5 3-8 7-8 14v3"
                  stroke="#A3123F"
                  strokeWidth="12"
                  strokeLinecap="round"
                />
                <circle cx="130" cy="172" r="7" fill="#A3123F" />

                {/* Trophy card */}
                <rect
                  x="165"
                  y="115"
                  width="105"
                  height="120"
                  rx="24"
                  fill="#A3123F"
                />
                {/* Trophy shape */}
                <path
                  d="M196 146h42v20c0 11.6-9.4 21-21 21s-21-9.4-21-21v-20z"
                  fill="#FFFFFF"
                />
                <path
                  d="M196 153c-7 0-11 4-11 9s4 9 11 9"
                  stroke="#FFFFFF"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                <path
                  d="M238 153c7 0 11 4 11 9s-4 9-11 9"
                  stroke="#FFFFFF"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                <rect x="213" y="186" width="8" height="14" fill="#FFFFFF" />
                <rect x="200" y="198" width="34" height="7" rx="3.5" fill="#FFFFFF" />

                {/* Floating sparkles */}
                <path
                  d="M250 55l4 10 10 4-10 4-4 10-4-10-10-4 10-4 4-10z"
                  fill="#A3123F"
                />
                <path
                  d="M52 240l3 7 7 3-7 3-3 7-3-7-7-3 7-3 3-7z"
                  fill="#A3123F"
                  opacity="0.7"
                />
                <circle cx="275" cy="95" r="5" fill="#7A0C2E" opacity="0.5" />
                <circle cx="48" cy="100" r="6" fill="#A3123F" opacity="0.4" />
              </svg>
            </motion.div>
            <motion.footer
              initial={shouldReduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.6 }}
              style={{
                gridColumn: '1 / -1',
                marginTop: '1.5rem',
                fontSize: '0.85rem',
                fontWeight: 600,
                color: 'var(--muted)',
                textAlign: 'center',
              }}
            >
              Made by Fahad
            </motion.footer>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  )
}
