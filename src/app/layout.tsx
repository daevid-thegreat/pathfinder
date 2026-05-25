import type { Metadata } from 'next'
import '@/styles/globals.css'
import Providers from '@/components/Providers'

export const metadata: Metadata = {
  title: 'Pathfinder by DBG',
  description: 'Discover your ideal university programme.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
