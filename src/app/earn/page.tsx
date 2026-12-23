import type { Metadata } from 'next'
import { Suspense } from 'react'
import EarnClient from './EarnClient'
import PublicEarn from './PublicEarn'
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
  keywords: ['play and earn', 'free html5 games', 'play games earn money', 'viewfi', 'sikka', 'browser games', 'radical brothers'],
  alternates: { canonical: '/earn' },
  openGraph: {
    title: 'Play & Earn — Play games. Get paid.',
    description: 'Free HTML5 games. Start from ViewFi and every minute you play earns sikka.',
    url: '/earn',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Play & Earn — Play games. Get paid.',
    description: 'Free HTML5 games. Start from ViewFi and every minute you play earns sikka.',
  },
}

export default async function EarnPage() {
  const games = await loadGames()
  return (
    // The public page is the fallback, so the HTML that search engines and slow
    // phones get already holds the full page. In the browser EarnClient then
    // reads ?s=&api= and switches to a paid session when the link has one.
    <Suspense fallback={<PublicEarn initialGames={games} />}>
      <EarnClient games={games} />
    </Suspense>
  )
}
