export function generateShareCard(scorePercent: number, playerName: string = 'Player'): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas')
    canvas.width = 1080
    canvas.height = 1080
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      return reject(new Error('Canvas context unavailable'))
    }

    const c = ctx

    // Light crimson theme palette:
    // --bg #FFF7F9, --card #FFFFFF, --card-2 #FDEBF0, --primary #A3123F, --primary-dark #7A0C2E, --text #2A0F18, --muted #8A6B75
    const BG = '#FFF7F9'
    const CARD = '#FFFFFF'
    const CARD_2 = '#FDEBF0'
    const PRIMARY = '#A3123F'
    const PRIMARY_DARK = '#7A0C2E'
    const TEXT = '#2A0F18'
    const MUTED = '#8A6B75'
    const BORDER = 'rgba(122, 12, 46, 0.12)'

    // Background
    c.fillStyle = BG
    c.fillRect(0, 0, 1080, 1080)

    // Curved wave shapes on background
    c.beginPath()
    c.moveTo(0, 1080)
    c.lineTo(0, 800)
    c.bezierCurveTo(200, 750, 450, 880, 600, 1080)
    c.closePath()
    c.fillStyle = 'rgba(163, 18, 63, 0.15)'
    c.fill()

    c.beginPath()
    c.moveTo(1080, 1080)
    c.lineTo(600, 1080)
    c.bezierCurveTo(750, 900, 950, 820, 1080, 850)
    c.closePath()
    c.fillStyle = 'rgba(122, 12, 46, 0.25)'
    c.fill()

    // Rounded rect helper
    function roundRect(x: number, y: number, w: number, h: number, r: number) {
      c.beginPath()
      c.moveTo(x + r, y)
      c.lineTo(x + w - r, y)
      c.quadraticCurveTo(x + w, y, x + w, y + r)
      c.lineTo(x + w, y + h - r)
      c.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
      c.lineTo(x + r, y + h)
      c.quadraticCurveTo(x, y + h, x, y + h - r)
      c.lineTo(x, y + r)
      c.quadraticCurveTo(x, y, x + r, y)
      c.closePath()
    }

    // Main Card
    c.fillStyle = CARD
    roundRect(70, 70, 940, 940, 44)
    c.fill()

    c.strokeStyle = BORDER
    c.lineWidth = 2
    roundRect(70, 70, 940, 940, 44)
    c.stroke()

    // Top Crimson Accent Header Bar
    const headerGrad = c.createLinearGradient(70, 0, 1010, 0)
    headerGrad.addColorStop(0, PRIMARY)
    headerGrad.addColorStop(1, PRIMARY_DARK)
    c.fillStyle = headerGrad
    roundRect(70, 70, 940, 105, 44)
    c.fill()
    c.fillRect(70, 120, 940, 55)

    // Header Title
    c.fillStyle = '#FFFFFF'
    c.font = `bold 38px -apple-system, "Segoe UI", sans-serif`
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText('DO YOU REALLY KNOW ME?', 540, 125)

    // Player Pill Badge
    c.fillStyle = CARD_2
    roundRect(290, 245, 500, 68, 34)
    c.fill()
    c.strokeStyle = 'rgba(163, 18, 63, 0.3)'
    c.lineWidth = 1.5
    roundRect(290, 245, 500, 68, 34)
    c.stroke()
    c.fillStyle = PRIMARY
    c.font = `800 28px -apple-system, "Segoe UI", sans-serif`
    let displayPlayerName = (playerName || 'Player').trim().toUpperCase()
    const maxBadgeTextWidth = 440
    while (c.measureText(displayPlayerName).width > maxBadgeTextWidth && displayPlayerName.length > 1) {
      displayPlayerName = displayPlayerName.slice(0, -1)
    }
    if (displayPlayerName !== (playerName || 'Player').trim().toUpperCase()) {
      displayPlayerName = `${displayPlayerName.slice(0, -1)}...`
    }
    c.fillText(displayPlayerName, 540, 279)

    // Large Crimson Score Percentage
    c.fillStyle = PRIMARY
    c.font = `900 210px -apple-system, "Segoe UI", sans-serif`
    c.fillText(`${scorePercent}%`, 540, 490)

    // Divider
    c.fillStyle = CARD_2
    c.fillRect(200, 630, 680, 4)

    // Call to action
    c.fillStyle = TEXT
    c.font = `800 46px -apple-system, "Segoe UI", sans-serif`
    c.fillText(`I scored ${scorePercent}% on Fahad's quiz.`, 540, 720)
    c.fillStyle = MUTED
    c.font = `600 36px -apple-system, "Segoe UI", sans-serif`
    c.fillText('Think you can beat me?', 540, 790)

    // Footer Server Link
    const serverUrl =
      typeof window !== 'undefined'
        ? window.location.origin
        : process.env.NEXT_PUBLIC_SERVER_URL || ''
    c.fillStyle = PRIMARY
    c.font = `700 28px -apple-system, "Segoe UI", sans-serif`
    c.fillText(serverUrl, 540, 930)

    canvas.toBlob((blob) => {
      if (blob) {
        resolve(blob)
      } else {
        reject(new Error('Failed to generate image blob'))
      }
    }, 'image/png')
  })
}
