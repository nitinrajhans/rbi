import type { Metadata } from 'next'
import { Suspense } from 'react'
import EarnClient from './EarnClient'
import { FEED, Game, parseFeed } from './games'

// The game list is loaded on the server and refreshed every 6 hours, so
// visitors see the games at once.
export const revalidate = 21600

async function loadGames(): Promise<Game[]> {
  try {
    const res = await fetch(FEED, { next: { revalidate: 21600 }, signal: AbortSignal.timeout(10000) })
    return parseFeed(await res.json())
  } catch {
    return []
  }
}

export const metadata: Metadata = {
  title: 'Play & Earn — Play free games, get paid | Radical Brothers Inc.',
  description: 'Hundreds of free HTML5 games, no download. Start from the ViewFi app and every minute you play earns sikka.',
  openGraph: {
    title: 'Play & Earn — Play games. Get paid.',
    description: 'Free HTML5 games. Start from ViewFi and every minute you play earns sikka.',
    type: 'website',
  },
}

export default async function EarnPage() {
  const games = await loadGames()
  return (
    <Suspense fallback={<div className="min-h-screen" style={{ background: '#0D0D1A' }} />}>
      <EarnClient games={games} />
    </Suspense>
  )
}
