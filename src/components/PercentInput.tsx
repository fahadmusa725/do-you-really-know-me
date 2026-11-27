'use client'

import { useState, useCallback } from 'react'

type Props = {
  value: string
  onChange: (v: string) => void
}

export default function PercentInput({ value, onChange }: Props) {
  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const raw = e.target.value
      // Allow only digits
      if (!/^\d*$/.test(raw)) return
      // Remove leading zeros (except single "0")
      const clean = raw === '' ? '' : String(parseInt(raw, 10))
      // Clamp to 0-100
      if (clean !== '' && parseInt(clean, 10) > 100) return
      onChange(raw === '' ? '' : clean)
    },
    [onChange],
  )

  const isValid = value !== '' && /^\d+$/.test(value) && parseInt(value, 10) >= 0 && parseInt(value, 10) <= 100

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
      <input
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        value={value}
        onChange={handleChange}
        maxLength={3}
        placeholder="0–100"
        style={{
          width: '6rem',
          padding: '0.75rem 1rem',
          fontSize: '1.5rem',
          fontWeight: 700,
          textAlign: 'center',
          border: `2px solid ${isValid ? '#4ade80' : '#555'}`,
          borderRadius: '0.5rem',
          background: 'transparent',
          color: 'inherit',
          outline: 'none',
          transition: 'border-color 0.2s',
        }}
      />
      <span style={{ fontSize: '1.5rem', fontWeight: 700 }}>%</span>
    </div>
  )
}
