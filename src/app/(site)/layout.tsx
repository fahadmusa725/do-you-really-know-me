import type { Metadata } from 'next'
import { Sora } from 'next/font/google'
import UserMenu from '@/components/UserMenu'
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
        <UserMenu />
        <div className="site-content">{children}</div>
      </body>
    </html>
  )
}
