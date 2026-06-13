import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'EtsyGuard — Shop Monitoring & Suspension Alerts',
  description: 'Monitor your Etsy shop for listing deactivations and suspension signals. Get alerts and AI-generated appeal letters.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
