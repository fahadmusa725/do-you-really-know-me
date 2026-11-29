export function generateShareCard(scorePercent: number, playerName: string = 'Player'): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas')
    canvas.width = 1080
    canvas.height = 1080
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      return reject(new Error('Canvas context unavailable'))
    }

    // Palette:
    // --bg: #FFF9E9
    // --surface: #FFF1A8
    // --primary: #8B78C8
    // --secondary: #C9B9F0
    // --ink: #29243A

    // Background
    ctx.fillStyle = '#FFF9E9'
    ctx.fillRect(0, 0, 1080, 1080)

    // Outer thick ink border with offset shadow effect
    ctx.lineWidth = 14
    ctx.strokeStyle = '#29243A'
    ctx.strokeRect(40, 40, 1000, 1000)

    // Top Header Badge
    ctx.fillStyle = '#8B78C8'
    ctx.fillRect(40, 40, 1000, 140)
    ctx.strokeRect(40, 40, 1000, 140)

    ctx.fillStyle = '#29243A'
    ctx.font = 'bold 44px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('DO YOU REALLY KNOW ME?', 540, 110)

    // Player chip
    ctx.fillStyle = '#FFF1A8'
    ctx.fillRect(340, 230, 400, 64)
    ctx.lineWidth = 8
    ctx.strokeRect(340, 230, 400, 64)
    ctx.fillStyle = '#29243A'
    ctx.font = 'bold 30px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    ctx.fillText(playerName.toUpperCase(), 540, 262)

    // Huge Score
    ctx.fillStyle = '#29243A'
    ctx.font = '900 240px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    ctx.fillText(`${scorePercent}%`, 540, 510)

    // Divider line
    ctx.fillStyle = '#C9B9F0'
    ctx.fillRect(240, 640, 600, 10)
    ctx.strokeRect(240, 640, 600, 10)

    // Call to action text
    ctx.fillStyle = '#29243A'
    ctx.font = 'bold 50px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    const line1 = `I scored ${scorePercent}% on the friendship test!`
    const line2 = 'Think you know me better?'
    ctx.fillText(line1, 540, 740)
    ctx.fillText(line2, 540, 820)

    // Bottom link
    const serverUrl = process.env.NEXT_PUBLIC_SERVER_URL || window.location.origin
    ctx.font = '600 32px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    ctx.fillStyle = '#29243A'
    ctx.fillText(serverUrl, 540, 940)

    canvas.toBlob((blob) => {
      if (blob) {
        resolve(blob)
      } else {
        reject(new Error('Failed to generate image blob'))
      }
    }, 'image/png')
  })
}
