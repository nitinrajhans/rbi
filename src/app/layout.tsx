import type { Metadata, Viewport } from 'next'
import { Inter, JetBrains_Mono } from 'next/font/google'
import './globals.css'
import { SITE_NAME, SITE_URL } from '@/lib/site'

// Fonts are downloaded at build time and served from this site, so the page
// no longer waits for fonts.googleapis.com before it can show text.
const inter = Inter({ subsets: ['latin'], display: 'swap', variable: '--font-inter' })
const mono = JetBrains_Mono({ subsets: ['latin'], display: 'swap', variable: '--font-mono' })

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'Radical Brothers Inc. — Financial Ecosystem',
  description: 'A decade-forged financial ecosystem built on precision trading, automated intelligence, and full-stack digital infrastructure. Crypto Futures, Forex, Gold, and Telegram Bot Development.',
  keywords: ['crypto trading', 'forex', 'gold trading', 'telegram bots', 'trading automation', 'financial ecosystem', 'radical brothers'],
  authors: [{ name: 'Radical Brothers Inc.' }],
  applicationName: SITE_NAME,
  alternates: { canonical: '/' },
  openGraph: {
    title: 'Radical Brothers Inc. — Financial Ecosystem',
    description: '10 Years. One Ecosystem. Trade. Build. Compound.',
    url: '/',
    siteName: SITE_NAME,
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Radical Brothers Inc.',
    description: '10 Years. One Ecosystem.',
  },
}

export const viewport: Viewport = {
  themeColor: '#0D0D1A',
  colorScheme: 'dark',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`dark ${inter.variable} ${mono.variable}`}>
      <body className="antialiased">{children}</body>
    </html>
  )
}
