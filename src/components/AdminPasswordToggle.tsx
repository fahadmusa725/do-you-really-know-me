'use client'

import { useEffect } from 'react'

export function AdminPasswordToggle() {
  useEffect(() => {
    const cleanups: Array<() => void> = []
    const inputs = document.querySelectorAll<HTMLInputElement>('input[type="password"]')

    inputs.forEach((input) => {
      const parent = input.parentElement
      if (!parent || parent.dataset.pwToggleAttached === '1') return
      parent.dataset.pwToggleAttached = '1'

      if (getComputedStyle(parent).position === 'static') {
        parent.style.position = 'relative'
      }
      input.style.paddingRight = '3.5rem'

      const btn = document.createElement('button')
      btn.type = 'button'
      btn.textContent = 'Show'
      btn.setAttribute('aria-label', 'Show password')
      btn.setAttribute('aria-pressed', 'false')
      Object.assign(btn.style, {
        position: 'absolute',
        right: '12px',
        top: '50%',
        transform: 'translateY(-50%)',
        background: 'none',
        border: 'none',
        cursor: 'pointer',
        fontSize: '0.82rem',
        fontWeight: '700',
        color: '#A3123F',
        padding: '2px 4px',
        zIndex: '2',
      })

      const onClick = () => {
        const isHidden = input.type === 'password'
        input.type = isHidden ? 'text' : 'password'
        btn.textContent = isHidden ? 'Hide' : 'Show'
        btn.setAttribute('aria-label', isHidden ? 'Hide password' : 'Show password')
        btn.setAttribute('aria-pressed', isHidden ? 'true' : 'false')
      }

      btn.addEventListener('click', onClick)
      parent.appendChild(btn)

      cleanups.push(() => {
        btn.removeEventListener('click', onClick)
        btn.remove()
        delete parent.dataset.pwToggleAttached
      })
    })

    return () => {
      cleanups.forEach((fn) => fn())
    }
  }, [])

  return null
}
