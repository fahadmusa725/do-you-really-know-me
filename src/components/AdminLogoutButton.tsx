'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'

export function AdminLogoutButton() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const handleLogout = async () => {
    setLoading(true)
    try {
      await fetch('/api/users/logout', {
        method: 'POST',
        credentials: 'include',
      })
      router.replace('/admin/login')
      router.refresh()
    } finally {
      setLoading(false)
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={loading}
      style={{
        width: '100%',
        padding: '0.6rem 1rem',
        backgroundColor: '#A3123F',
        color: '#FFFFFF',
        border: 'none',
        borderRadius: '9999px',
        fontSize: '0.875rem',
        fontWeight: 700,
        cursor: loading ? 'not-allowed' : 'pointer',
        marginTop: '0.5rem',
      }}
    >
      {loading ? 'Logging out...' : 'Log out'}
    </button>
  )
}
