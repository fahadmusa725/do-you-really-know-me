import React from 'react'

export function AdminLogo() {
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}>
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="#A3123F" />
        <path
          d="M12.5 12.2C12.5 10.3 14.1 8.8 16 8.8C17.9 8.8 19.5 10.2 19.5 12C19.5 13.4 18.7 14.3 17.6 15C16.7 15.6 16 16.3 16 17.5V18.2"
          stroke="#FFFFFF"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <circle cx="16" cy="22.5" r="1.6" fill="#FFFFFF" />
      </svg>
      <span
        style={{
          fontWeight: 800,
          fontSize: '1.05rem',
          color: '#2A0F18',
          letterSpacing: '-0.01em',
        }}
      >
        Do You Really Know Me
      </span>
    </div>
  )
}

export function AdminIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#A3123F" />
      <path
        d="M12.5 12.2C12.5 10.3 14.1 8.8 16 8.8C17.9 8.8 19.5 10.2 19.5 12C19.5 13.4 18.7 14.3 17.6 15C16.7 15.6 16 16.3 16 17.5V18.2"
        stroke="#FFFFFF"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <circle cx="16" cy="22.5" r="1.6" fill="#FFFFFF" />
    </svg>
  )
}
