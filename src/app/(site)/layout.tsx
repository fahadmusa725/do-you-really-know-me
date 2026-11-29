import type { Metadata } from 'next'
import { Sora } from 'next/font/google'
import '../globals.css'

const sora = Sora({
  subsets: ['latin'],
  weight: ['400', '600', '700', '800'],
  display: 'swap',
  variable: '--font-sora',
})

export const metadata: Metadata = {
  title: 'Do You Really Know Me',
  description: 'A personal quiz app',
}

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={sora.variable}>
      <body className="site-body">
        {/* Faint crimson wave top right */}
        <svg
          className="bg-wave bg-wave-top-right"
          viewBox="0 0 400 300"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M0 0C120 40 240 20 320 120C380 195 400 280 400 300V0H0Z"
            fill="url(#wave-grad-top)"
          />
          <defs>
            <linearGradient id="wave-grad-top" x1="400" y1="0" x2="150" y2="250" gradientUnits="userSpaceOnUse">
              <stop stopColor="#F7C9D6" stopOpacity="0.7" />
              <stop offset="1" stopColor="#FDEBF0" stopOpacity="0.1" />
            </linearGradient>
          </defs>
        </svg>

        {/* Large crimson curved wave bottom left */}
        <svg
          className="bg-wave bg-wave-bottom-left"
          viewBox="0 0 500 400"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M0 400V120C80 90 180 110 260 190C340 270 380 370 390 400H0Z"
            fill="url(#wave-grad-bl)"
          />
          <defs>
            <linearGradient id="wave-grad-bl" x1="0" y1="400" x2="300" y2="150" gradientUnits="userSpaceOnUse">
              <stop stopColor="#A3123F" stopOpacity="0.85" />
              <stop offset="1" stopColor="#7A0C2E" stopOpacity="0.4" />
            </linearGradient>
          </defs>
        </svg>

        {/* Large crimson curved wave bottom right */}
        <svg
          className="bg-wave bg-wave-bottom-right"
          viewBox="0 0 600 450"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M600 450H150C190 380 270 290 370 230C470 170 560 140 600 130V450Z"
            fill="url(#wave-grad-br)"
          />
          <defs>
            <linearGradient id="wave-grad-br" x1="600" y1="450" x2="250" y2="200" gradientUnits="userSpaceOnUse">
              <stop stopColor="#7A0C2E" stopOpacity="0.9" />
              <stop offset="0.6" stopColor="#A3123F" stopOpacity="0.75" />
              <stop offset="1" stopColor="#F7C9D6" stopOpacity="0.3" />
            </linearGradient>
          </defs>
        </svg>

        <div className="site-content">{children}</div>
      </body>
    </html>
  )
}
