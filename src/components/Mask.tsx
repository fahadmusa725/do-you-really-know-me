'use client'

import { useRef, useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'

// SVG silhouette path for the mask (a simple person shape)
const PERSON_PATH =
  'M200,80 C200,120 230,140 260,160 C290,180 310,200 310,240 L310,400 L90,400 L90,240 C90,200 110,180 140,160 C170,140 200,120 200,80 Z M200,30 C220,30 240,50 240,70 C240,90 220,110 200,110 C180,110 160,90 160,70 C160,50 180,30 200,30 Z'

export default function Mask() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [revealed, setRevealed] = useState(false)
  const [eraseRadius] = useState(40)
  const router = useRouter()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    canvas.width = 400
    canvas.height = 430

    // Draw the mask (dark silhouette)
    ctx.fillStyle = '#1a1a2e'
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    // Draw person silhouette cutout
    const path = new Path2D(PERSON_PATH)
    ctx.fillStyle = '#e8d5c4'
    ctx.fill(path)

    // Draw question marks over mask area
    ctx.fillStyle = 'rgba(255,255,255,0.3)'
    ctx.font = 'bold 48px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('?', 200, 230)
    ctx.font = 'bold 28px sans-serif'
    ctx.fillText('Do you know me?', 200, 390)
  }, [])

  const erase = useCallback(
    (clientX: number, clientY: number) => {
      const canvas = canvasRef.current
      if (!canvas || revealed) return
      const ctx = canvas.getContext('2d')
      if (!ctx) return

      const rect = canvas.getBoundingClientRect()
      const scaleX = canvas.width / rect.width
      const scaleY = canvas.height / rect.height
      const x = (clientX - rect.left) * scaleX
      const y = (clientY - rect.top) * scaleY

      ctx.globalCompositeOperation = 'destination-out'
      ctx.beginPath()
      ctx.arc(x, y, eraseRadius, 0, Math.PI * 2)
      ctx.fill()
      ctx.globalCompositeOperation = 'source-over'

      // Check how much is revealed
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
      let transparent = 0
      for (let i = 3; i < imageData.data.length; i += 4) {
        if (imageData.data[i] < 128) transparent++
      }
      const total = canvas.width * canvas.height
      if (transparent / total > 0.6) {
        setRevealed(true)
        setTimeout(() => router.push('/auth'), 800)
      }
    },
    [revealed, eraseRadius, router],
  )

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (e.buttons !== 1) return
      erase(e.clientX, e.clientY)
    },
    [erase],
  )

  const handleTouchMove = useCallback(
    (e: React.TouchEvent<HTMLCanvasElement>) => {
      e.preventDefault()
      const touch = e.touches[0]
      erase(touch.clientX, touch.clientY)
    },
    [erase],
  )

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      erase(e.clientX, e.clientY)
    },
    [erase],
  )

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        background: '#0d0d1a',
        padding: '1rem',
      }}
    >
      <p
        style={{
          color: '#ccc',
          marginBottom: '1.5rem',
          fontSize: '1rem',
          letterSpacing: '0.05em',
        }}
      >
        Scratch to reveal
      </p>
      <div style={{ position: 'relative', cursor: 'crosshair' }}>
        {/* Face placeholder behind canvas */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '8rem',
            userSelect: 'none',
          }}
        >
          😊
        </div>
        <canvas
          ref={canvasRef}
          onMouseMove={handleMouseMove}
          onClick={handleClick}
          onTouchMove={handleTouchMove}
          style={{
            display: 'block',
            maxWidth: '100%',
            borderRadius: '1rem',
            opacity: revealed ? 0 : 1,
            transition: 'opacity 0.8s ease',
          }}
        />
      </div>
      <p style={{ color: '#555', marginTop: '1rem', fontSize: '0.85rem' }}>
        Reveal to continue
      </p>
    </div>
  )
}
