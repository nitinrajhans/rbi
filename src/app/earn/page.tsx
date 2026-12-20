import type { Metadata } from 'next'
import { Suspense } from 'react'
import EarnClient from './EarnClient'

export const metadata: Metadata = {
  title: 'Play & Earn — Radical Brothers Inc.',
  description: 'Play free HTML5 games and earn rewards.',
  // Session links carry a private token: keep them out of search results.
  robots: { index: false, follow: false },
}

export default function EarnPage() {
  return (
    <Suspense fallback={<div className="min-h-screen" style={{ background: '#0D0D1A' }} />}>
      <EarnClient />
    </Suspense>
  )
}
