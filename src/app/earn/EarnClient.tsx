'use client'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'next/navigation'

// Play & Earn games page.
//
// The MiniFaucet app sends users here as /earn?s=<session token>&api=<its API>.
// The user picks a GameMonetize game and plays. The page measures ACTIVE play
// time and reports it to the MiniFaucet API every few seconds; the API only
// accepts as much time as really passed. When the session length is reached,
// the reward is added and the user is sent back.
//
// Active play = this tab is visible, the game is loaded, and the user
// interacted with the game in the last IDLE_MS. The game runs in a
// cross-origin iframe, so its taps and keys cannot be read directly. Instead:
//  - tapping/clicking the game moves focus into the iframe -> this window gets
//    a "blur" event = one interaction;
//  - every few seconds focus is quietly taken back from the game, so the next
//    tap produces a new blur (and a key press lands here first, then focus is
//    handed straight back to the game);
//  - if neither works (some phones), a "Still playing? Tap here" button shows
//    before the timer pauses.

type Game = { slug: string; title: string; category: string; w: number; h: number }
type Session = {
  status: 'pending' | 'completed' | 'failed' | 'expired'
  requiredSeconds: number
  activeSeconds: number
  reward: number
  currencyName: string
  platform: 'web' | 'telegram'
  returnUrl: string
  game: { slug: string; title: string } | null
  games?: Game[]
  done?: boolean
  message?: string
  alreadyDone?: boolean
}
type Phase = 'loading' | 'error' | 'pick' | 'playing' | 'finishing' | 'done'

const IDLE_MS = 12000          // no interaction for this long -> timer pauses
const NUDGE_MS = 8000          // show the "still playing?" button after this
const PULSE_MS = 6000          // take focus back from the game this often
const BEAT_MS = 5000           // report play time this often
const TICK_MS = 250

const APP_URL = (process.env.NEXT_PUBLIC_MINIFAUCET_URL || 'https://mini-faucet.vercel.app').replace(/\/+$/, '')
const EXTRA_API_HOSTS = (process.env.NEXT_PUBLIC_MINIFAUCET_API_HOSTS || '')
  .split(',').map(h => h.trim().toLowerCase()).filter(Boolean)

// Only talk to our own MiniFaucet API: the Cloudflare tunnel, hosts listed in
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

const gameUrl = (slug: string) => `https://html5.gamemonetize.co/${slug}/`
const thumbUrl = (slug: string) => `https://img.gamemonetize.com/${slug}/512x384.jpg`
const fmt = (n: number) => (Math.round(n * 100) / 100).toLocaleString()

export default function EarnClient() {
  const params = useSearchParams()
  const token = (params.get('s') || '').toLowerCase()
  const api = useMemo(() => cleanApi(params.get('api')), [params])
  const validToken = /^[a-f0-9]{48}$/.test(token)

  const [phase, setPhase] = useState<Phase>('loading')
  const [error, setError] = useState('')
  const [session, setSession] = useState<Session | null>(null)
  const [games, setGames] = useState<Game[]>([])
  const [category, setCategory] = useState('All')
  const [game, setGame] = useState<Game | null>(null)
  const [serverSec, setServerSec] = useState(0)
  const [pendingMs, setPendingMs] = useState(0)
  const [status, setStatus] = useState<'waiting' | 'active' | 'idle' | 'hidden' | 'loading'>('loading')
  const [nudge, setNudge] = useState(false)
  const [notice, setNotice] = useState('')
  const [countdown, setCountdown] = useState(5)

  const iframeRef = useRef<HTMLIFrameElement | null>(null)
  const pulseRef = useRef<HTMLButtonElement | null>(null)
  const loadedRef = useRef(false)
  const lastEvidence = useRef(0)
  const lastPulse = useRef(0)
  const pendingRef = useRef(0)        // active ms not yet reported
  const beatBusy = useRef(false)
  const finishing = useRef(false)

  const call = useCallback(async (path: string, body?: unknown): Promise<{ ok: boolean; status: number; data: Session }> => {
    const res = await fetch(`${api}/playearn/s/${token}${path}`, {
      method: body === undefined ? 'GET' : 'POST',
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: 'no-store',
    })
    let data: Session
    try { data = await res.json() } catch { data = { message: 'Unexpected answer from the server' } as Session }
    return { ok: res.ok, status: res.status, data }
  }, [api, token])

  // Load the session and the game list.
  useEffect(() => {
    if (!validToken || !api) { setPhase('error'); setError(''); return }
    let alive = true
    ;(async () => {
      try {
        const r = await call('')
        if (!alive) return
        if (!r.ok) { setPhase('error'); setError(r.data.message || 'This play link is not valid.'); return }
        setSession(r.data)
        setServerSec(r.data.activeSeconds || 0)
        if (r.data.status === 'completed') { setPhase('done'); return }
        if (r.data.status !== 'pending') { setPhase('error'); setError('This session has expired. Start a new one from the app.'); return }
        setGames(r.data.games || [])
        setPhase('pick')
      } catch {
        if (alive) { setPhase('error'); setError('Could not reach the rewards server. Please try again in a minute.') }
      }
    })()
    return () => { alive = false }
  }, [validToken, api, call])

  const required = session?.requiredSeconds || 60
  const shownSec = Math.min(required, serverSec + Math.floor(pendingMs / 1000))
  const progress = Math.min(1, shownSec / required)

  const evidence = useCallback(() => {
    lastEvidence.current = Date.now()
    setNudge(false)
  }, [])

  const finish = useCallback(async () => {
    if (finishing.current) return
    finishing.current = true
    setPhase('finishing')
    try {
      const r = await call('/complete', {})
      if (r.ok) {
        setSession(s => (s ? { ...s, ...r.data, games: undefined } : r.data))
        setPhase('done')
        return
      }
      if (r.status === 400) {
        // Not quite there yet (server clock): keep playing.
        finishing.current = false
        setPhase('playing')
        return
      }
      setPhase('error')
      setError(r.data.message || 'This session could not be finished.')
    } catch {
      finishing.current = false
      setPhase('playing')
      setNotice('Connection problem. Keep playing, we will retry.')
    }
  }, [call])

  const beat = useCallback(async () => {
    if (!game || beatBusy.current || finishing.current) return
    beatBusy.current = true
    const sending = Math.min(pendingRef.current, 7000)
    try {
      const r = await call('/beat', { activeMs: sending, game: { slug: game.slug, title: game.title } })
      if (r.ok) {
        pendingRef.current = Math.max(0, pendingRef.current - sending)
        setPendingMs(pendingRef.current)
        setServerSec(r.data.activeSeconds || 0)
        setNotice('')
        if (r.data.done) finish()
      } else if (r.status === 409 || r.status === 410) {
        if (r.data.status === 'completed') { setSession(s => (s ? { ...s, ...r.data } : r.data)); setPhase('done') }
        else { setPhase('error'); setError(r.data.message || 'This session has ended.') }
      } else if (r.status !== 429) {
        setNotice(r.data.message || 'Could not save play time. Retrying…')
      }
    } catch {
      setNotice('Connection problem. Keep playing, we will retry.')
    } finally {
      beatBusy.current = false
    }
  }, [call, finish, game])

  // Activity tracking while a game is open.
  useEffect(() => {
    if (phase !== 'playing' || !game) return
    let lastTick = Date.now()

    const inGame = () => !!iframeRef.current && document.activeElement === iframeRef.current
    const onBlur = () => { setTimeout(() => { if (inGame()) evidence() }, 0) }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return
      evidence()
      // Hand the keyboard straight back to the game.
      iframeRef.current?.focus()
    }
    const onVis = () => { if (document.visibilityState !== 'visible') setStatus('hidden') }
    window.addEventListener('blur', onBlur)
    window.addEventListener('keydown', onKey)
    document.addEventListener('visibilitychange', onVis)

    const tick = setInterval(() => {
      const now = Date.now()
      const dt = Math.min(1000, now - lastTick)
      lastTick = now
      if (document.visibilityState !== 'visible') { setStatus('hidden'); return }
      if (!loadedRef.current) { setStatus('loading'); return }
      const since = now - lastEvidence.current
      if (lastEvidence.current === 0) { setStatus('waiting'); return }
      if (since > IDLE_MS) { setStatus('idle'); setNudge(true); return }
      setStatus('active')
      if (since > NUDGE_MS) setNudge(true)
      pendingRef.current += dt
      setPendingMs(pendingRef.current)
      // Take focus back so the next tap on the game shows up as a new blur.
      if (inGame() && since > PULSE_MS && now - lastPulse.current > PULSE_MS) {
        lastPulse.current = now
        pulseRef.current?.focus({ preventScroll: true })
      }
    }, TICK_MS)

    beat() // first beat starts the server clock
    const beats = setInterval(beat, BEAT_MS)

    return () => {
      clearInterval(tick)
      clearInterval(beats)
      window.removeEventListener('blur', onBlur)
      window.removeEventListener('keydown', onKey)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [phase, game, beat, evidence])

  // Done: count down, then go back to the app (website users).
  useEffect(() => {
    if (phase !== 'done' || !session || session.platform !== 'web' || !session.returnUrl) return
    if (countdown <= 0) { window.location.href = session.returnUrl; return }
    const t = setTimeout(() => setCountdown(c => c - 1), 1000)
    return () => clearTimeout(t)
  }, [phase, session, countdown])

  const pick = (g: Game) => {
    loadedRef.current = false
    lastEvidence.current = 0
    setNudge(false)
    setStatus('loading')
    setGame(g)
    setPhase('playing')
    window.scrollTo({ top: 0 })
  }

  const backToList = () => {
    setGame(null)
    setPhase('pick')
  }

  const categories = useMemo(() => ['All', ...Array.from(new Set(games.map(g => g.category).filter(Boolean))).slice(0, 12)], [games])
  const shown = category === 'All' ? games : games.filter(g => g.category === category)
  const cur = session?.currencyName || 'Coins'

  const statusText = {
    loading: 'Loading the game…',
    waiting: 'Tap the game to start the timer',
    active: 'Playing — timer running',
    idle: 'Paused — tap the game to continue',
    hidden: 'Paused — come back to this tab',
  }[status]

  return (
    <main className="min-h-screen text-white" style={{ background: '#0D0D1A' }}>
      {/* focus target for the activity check */}
      <button ref={pulseRef} tabIndex={-1} aria-hidden="true" className="fixed -left-[9999px] top-0 w-px h-px opacity-0" />

      <header className="sticky top-0 z-30 glass-strong">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
          <a href="/" className="flex items-center gap-2 min-w-0">
            <img src="/logo-light.svg" alt="Radical Brothers Inc." width={28} height={28} />
            <span className="font-mono text-xs tracking-[3px] text-gray-300 hidden sm:inline">RADICAL BROTHERS</span>
          </a>
          <span className="font-semibold text-sm">🎮 Play &amp; Earn</span>
          {session && (phase === 'playing' || phase === 'pick' || phase === 'finishing') ? (
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300 whitespace-nowrap">+{fmt(session.reward)} {cur}</span>
          ) : <span className="w-10" />}
        </div>
        {(phase === 'playing' || phase === 'pick' || phase === 'finishing') && session && (
          <div className="h-1.5 bg-white/5">
            <div className="h-full transition-all duration-300" style={{ width: `${progress * 100}%`, background: 'linear-gradient(90deg,#8B5CF6,#10B981)' }} />
          </div>
        )}
      </header>

      <div className="max-w-6xl mx-auto px-3 sm:px-4 py-4">
        {phase === 'loading' && (
          <div className="py-24 text-center text-gray-400">Loading your session…</div>
        )}

        {phase === 'error' && (
          <div className="max-w-md mx-auto mt-16 glass rounded-3xl p-8 text-center">
            <div className="text-5xl mb-3">🎮</div>
            {error ? (
              <>
                <h1 className="text-xl font-bold mb-2">Session unavailable</h1>
                <p className="text-gray-400 text-sm mb-6">{error}</p>
              </>
            ) : (
              <>
                <h1 className="text-xl font-bold mb-2">Play &amp; Earn</h1>
                <p className="text-gray-400 text-sm mb-6">Open this page from the <b>Play &amp; Earn</b> section of the ViewFi app to get paid for playing.</p>
              </>
            )}
            <a href={session?.returnUrl || `${APP_URL}/play`} className="inline-block px-6 py-3 rounded-xl font-semibold bg-purple-700 hover:bg-purple-600 transition">Go to the app</a>
          </div>
        )}

        {phase === 'pick' && session && (
          <>
            <div className="glass rounded-2xl p-4 sm:p-5 mb-4 flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="flex-1">
                <h1 className="text-lg sm:text-xl font-bold">Pick a game</h1>
                <p className="text-gray-400 text-sm mt-1">
                  Play for <b className="text-white">{required} seconds</b> to earn <b className="text-emerald-300">{fmt(session.reward)} {cur}</b>.
                  The timer runs only while you are playing.
                  {serverSec > 0 && <> You already have <b className="text-white">{serverSec}s</b>.</>}
                </p>
              </div>
            </div>

            {categories.length > 2 && (
              <div className="flex gap-2 overflow-x-auto pb-3 mb-1" style={{ scrollbarWidth: 'none' }}>
                {categories.map(c => (
                  <button key={c} onClick={() => setCategory(c)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition ${category === c ? 'bg-purple-700 border-purple-500' : 'border-white/10 text-gray-300 hover:border-purple-500/50'}`}>
                    {c}
                  </button>
                ))}
              </div>
            )}

            {games.length === 0 ? (
              <div className="py-16 text-center text-gray-400">No games right now. Please try again in a few minutes.</div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {shown.map(g => (
                  <button key={g.slug} onClick={() => pick(g)} className="text-left glass rounded-2xl overflow-hidden hover:border-purple-500/50 hover:-translate-y-0.5 transition">
                    <div className="aspect-[4/3] bg-black/40">
                      <img src={thumbUrl(g.slug)} alt="" loading="lazy" className="w-full h-full object-cover" />
                    </div>
                    <div className="p-2.5">
                      <div className="text-sm font-semibold truncate">{g.title}</div>
                      <div className="text-[11px] text-gray-500 truncate">{g.category || 'Game'}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </>
        )}

        {(phase === 'playing' || phase === 'finishing') && game && session && (
          <>
            <div className="flex items-center gap-3 mb-3">
              <button onClick={backToList} disabled={phase === 'finishing'} className="px-3 py-2 rounded-xl text-xs font-semibold border border-white/10 hover:border-purple-500/50 transition">← Games</button>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold truncate">{game.title}</div>
                <div className={`text-xs ${status === 'active' ? 'text-emerald-300' : 'text-amber-300'}`}>{phase === 'finishing' ? 'Adding your reward…' : statusText}</div>
              </div>
              <div className="text-right">
                <div className="font-mono text-lg font-bold leading-none">{shownSec}<span className="text-gray-500 text-sm">/{required}s</span></div>
              </div>
            </div>

            <div className="relative rounded-2xl overflow-hidden border border-purple-500/20 bg-black mx-auto"
              style={{ width: '100%', maxWidth: game.w && game.h ? `min(100%, calc((100vh - 170px) * ${game.w / game.h}))` : '100%', aspectRatio: game.w && game.h ? `${game.w} / ${game.h}` : '4 / 3', maxHeight: 'calc(100vh - 170px)' }}>
              <iframe
                ref={iframeRef}
                key={game.slug}
                src={gameUrl(game.slug)}
                title={game.title}
                className="absolute inset-0 w-full h-full"
                allow="autoplay; fullscreen; gamepad; clipboard-write"
                allowFullScreen
                // No allow-top-navigation: an in-game ad click must not take
                // this page (and the running session) away. Ads still open in
                // a new tab through allow-popups.
                sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-forms allow-pointer-lock allow-orientation-lock allow-presentation"
                onLoad={() => { loadedRef.current = true }}
              />
              {nudge && phase === 'playing' && (
                <button onClick={() => { evidence(); iframeRef.current?.focus() }}
                  className="absolute left-1/2 -translate-x-1/2 bottom-3 px-4 py-2 rounded-full text-sm font-bold bg-amber-400 text-black shadow-lg animate-pulse">
                  Still playing? Tap here
                </button>
              )}
            </div>
            {notice && <p className="text-center text-xs text-amber-300 mt-2">{notice}</p>}
            <p className="text-center text-xs text-gray-500 mt-3">Keep tapping or using the keys in the game. The timer pauses if you stop, switch tabs or lock your phone.</p>
          </>
        )}

        {phase === 'done' && session && (
          <div className="max-w-md mx-auto mt-16 glass rounded-3xl p-8 text-center">
            <div className="text-6xl mb-3">🎉</div>
            <h1 className="text-2xl font-bold mb-1">+{fmt(session.reward)} {cur}</h1>
            <p className="text-gray-400 text-sm mb-6">Added to your balance. Thanks for playing!</p>
            {session.platform === 'web' ? (
              <>
                <a href={session.returnUrl} className="inline-block px-6 py-3 rounded-xl font-semibold bg-purple-700 hover:bg-purple-600 transition">Back to the app</a>
                <p className="text-xs text-gray-500 mt-3">Going back in {Math.max(0, countdown)}…</p>
              </>
            ) : (
              <>
                <a href={session.returnUrl} className="inline-block px-6 py-3 rounded-xl font-semibold bg-purple-700 hover:bg-purple-600 transition">Back to Telegram</a>
                <p className="text-xs text-gray-500 mt-3">You can also just close this page. Your reward is already in the app.</p>
              </>
            )}
          </div>
        )}
      </div>
    </main>
  )
}
