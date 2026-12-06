'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'

type UserInfo = {
  id: string
  name?: string
}

export default function UserMenu() {
  const router = useRouter()
  const pathname = usePathname()

  const [user, setUser] = useState<UserInfo | null>(null)
  const [open, setOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const [error, setError] = useState('')
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let active = true
    async function fetchUser() {
      try {
        const res = await fetch('/api/users/me', { credentials: 'include' })
        if (!res.ok) {
          if (active) setUser(null)
          return
        }
        const data = await res.json()
        if (active) {
          setUser(data?.user ?? null)
        }
      } catch {
        if (active) setUser(null)
      }
    }
    fetchUser()
    return () => {
      active = false
    }
  }, [pathname])

  useEffect(() => {
    if (!open) return

    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  const handleLogout = useCallback(async () => {
    setLoggingOut(true)
    setError('')
    try {
      const res = await fetch('/api/users/logout', {
        method: 'POST',
        credentials: 'include',
      })
      if (!res.ok) {
        throw new Error('Failed to log out. Please try again.')
      }
      setUser(null)
      setOpen(false)
      router.replace('/')
      router.refresh()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Logout failed')
    } finally {
      setLoggingOut(false)
    }
  }, [router])

  if (!user) return null

  const rawName = typeof user.name === 'string' && user.name.trim() ? user.name.trim() : 'Player'
  const displayName = rawName.length > 14 ? `${rawName.slice(0, 14)}...` : rawName
  const initial = rawName.charAt(0).toUpperCase()

  return (
    <div
      ref={containerRef}
      style={{
        position: 'fixed',
        top: '16px',
        right: '16px',
        zIndex: 40,
      }}
    >
      <button
        type="button"
        onClick={() => {
          setOpen((v) => !v)
          setError('')
        }}
        aria-expanded={open}
        aria-haspopup="menu"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.5rem',
          padding: '0.4rem 0.9rem 0.4rem 0.4rem',
          backgroundColor: 'var(--card)',
          color: 'var(--text)',
          border: '1px solid var(--border)',
          borderRadius: '9999px',
          boxShadow: '0 4px 14px rgba(122, 12, 46, 0.08)',
          cursor: 'pointer',
          fontSize: '0.875rem',
          fontWeight: 700,
        }}
      >
        <span
          style={{
            width: '28px',
            height: '28px',
            borderRadius: '50%',
            backgroundColor: 'var(--primary)',
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '0.8rem',
            fontWeight: 800,
            flexShrink: 0,
          }}
        >
          {initial}
        </span>
        <span>{displayName}</span>
      </button>

      {open && (
        <div
          role="menu"
          style={{
            position: 'absolute',
            top: 'calc(100% + 8px)',
            right: 0,
            minWidth: '180px',
            backgroundColor: 'var(--card)',
            border: '1px solid var(--border)',
            borderRadius: '16px',
            boxShadow: '0 12px 30px rgba(122, 12, 46, 0.12)',
            padding: '0.5rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.25rem',
          }}
        >
          <Link
            href="/leaderboard"
            role="menuitem"
            onClick={() => setOpen(false)}
            style={{
              display: 'block',
              padding: '0.6rem 0.85rem',
              borderRadius: '10px',
              fontSize: '0.9rem',
              fontWeight: 600,
              color: 'var(--text)',
              textDecoration: 'none',
            }}
          >
            Leaderboard
          </Link>

          <button
            type="button"
            role="menuitem"
            onClick={handleLogout}
            disabled={loggingOut}
            style={{
              width: '100%',
              textAlign: 'left',
              padding: '0.6rem 0.85rem',
              borderRadius: '10px',
              border: 'none',
              backgroundColor: 'transparent',
              fontSize: '0.9rem',
              fontWeight: 700,
              color: 'var(--primary)',
              cursor: loggingOut ? 'not-allowed' : 'pointer',
            }}
          >
            {loggingOut ? 'Logging out...' : 'Log out'}
          </button>

          {error && (
            <div
              style={{
                padding: '0.4rem 0.75rem',
                fontSize: '0.78rem',
                fontWeight: 600,
                color: '#DC2626',
              }}
            >
              {error}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
