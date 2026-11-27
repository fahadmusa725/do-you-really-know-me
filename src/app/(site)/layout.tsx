import type { Metadata } from 'next'
import '../globals.css'

export const metadata: Metadata = {
  title: 'Do You Really Know Me',
  description: 'A personal quiz app',
}

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
