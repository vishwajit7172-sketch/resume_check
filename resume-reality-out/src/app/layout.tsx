import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Resume Reality Check — Know Your Real Score',
  description: 'Get your real job chances in 10 seconds. No sugarcoating. Brutal feedback. Real action plan.',
  openGraph: {
    title: 'Resume Reality Check',
    description: 'Think your resume is strong? Let\'s check.',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
