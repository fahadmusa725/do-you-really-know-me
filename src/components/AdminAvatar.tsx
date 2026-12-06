'use client'

import React from 'react'
import { useAuth } from '@payloadcms/ui'

export function AdminAvatar() {
  const { user } = useAuth()
  const raw =
    (user && typeof user.name === 'string' && user.name.trim()) ||
    (user && typeof user.email === 'string' && user.email.trim()) ||
    'A'
  const initial = raw.charAt(0).toUpperCase()

  return (
    <div
      className="admin-avatar-circle"
      style={{
        width: '28px',
        height: '28px',
        borderRadius: '50%',
        backgroundColor: '#7A0C2E',
        color: '#FFFFFF',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '0.8rem',
        fontWeight: 800,
        lineHeight: 1,
        flexShrink: 0,
      }}
    >
      {initial}
    </div>
  )
}
