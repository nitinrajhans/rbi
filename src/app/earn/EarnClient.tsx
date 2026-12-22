'use client'
import { useMemo } from 'react'
import { useSearchParams } from 'next/navigation'
import PublicEarn from './PublicEarn'
import SessionEarn from './SessionEarn'
import type { Game } from './games'

// Play & Earn page.
//  - Opened from the ViewFi app (/earn?s=<session token>&api=<ViewFi API>):
//    a paid session, see SessionEarn.
//  - Anyone else: what Play & Earn is, a link to ViewFi, and free play.

const EXTRA_API_HOSTS = (process.env.NEXT_PUBLIC_MINIFAUCET_API_HOSTS || '')
  .split(',').map(h => h.trim().toLowerCase()).filter(Boolean)

// Only talk to our own ViewFi API: the Cloudflare tunnel, hosts listed in
// NEXT_PUBLIC_MINIFAUCET_API_HOSTS, or localhost while developing.
function cleanApi(raw: string | null): string | null {
  if (!raw) return null
  try {
    const u = new URL(raw)
    const host = u.hostname.toLowerCase()
    const path = u.pathname.replace(/\/+$/, '')
    if (!path.endsWith('/api')) return null
    const local = host === 'localhost' || host === '127.0.0.1'
    if (u.protocol === 'https:' && (host.endsWith('.trycloudflare.com') || EXTRA_API_HOSTS.includes(host))) return u.origin + path
    if (local) return u.origin + path
  } catch { /* invalid */ }
  return null
}

export default function EarnClient({ games }: { games: Game[] }) {
  const params = useSearchParams()
  const token = (params.get('s') || '').toLowerCase()
  const api = useMemo(() => cleanApi(params.get('api')), [params])

  if (/^[a-f0-9]{48}$/.test(token) && api) return <SessionEarn token={token} api={api} initialGames={games} />
  if (params.get('s')) return <PublicEarn notice="This play link is not valid." initialGames={games} />
  return <PublicEarn initialGames={games} />
}
