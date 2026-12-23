'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import { CheckCircle2, Coins, EyeOff, Hand, Loader2, MousePointerClick, PartyPopper, PauseCircle, Send, Timer } from 'lucide-react'
import PublicEarn from './PublicEarn'
import { cleanTitle } from './games'
import GameBackground from './GameBackground'
import { motion } from 'framer-motion'
import { Enter, MotionRoot, Orbs, Reveal, Shine } from './motion'
import { fmt, FullscreenButton, Game, GameBrowser, GameFrame, GRAD, Header, ProgressRing, VIEWFI_URL } from './ui'

// /earn?s=<token>&api=<ViewFi API>: a paid session opened from the ViewFi app.
//
// The page measures ACTIVE play time and reports it to the ViewFi API every
// few seconds; the API only accepts as much time as really passed. When the
// session length is reached, the reward is added and the user is sent back.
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
type Status = 'waiting' | 'active' | 'idle' | 'hidden' | 'loading'

const IDLE_MS = 12000          // no interaction for this long -> timer pauses
const NUDGE_MS = 8000          // show the "still playing?" button after this
const PULSE_MS = 6000          // take focus back from the game this often
const BEAT_MS = 5000           // report play time this often
const TICK_MS = 250

const STATUS: Record<Status, { text: string; dot: string; tone: string }> = {
  loading: { text: 'Loading the game…', dot: 'bg-gray-400', tone: 'text-gray-400' },
  waiting: { text: 'Tap the game to start the timer', dot: 'bg-amber-400 animate-pulse', tone: 'text-amber-300' },
  active: { text: 'Playing · timer running', dot: 'bg-emerald-400 animate-pulse', tone: 'text-emerald-300' },
  idle: { text: 'Paused · tap the game to continue', dot: 'bg-amber-400', tone: 'text-amber-300' },
  hidden: { text: 'Paused · come back to this tab', dot: 'bg-amber-400', tone: 'text-amber-300' },
}

export default function SessionEarn({ token, api, initialGames }: { token: string; api: string; initialGames: Game[] }) {
  const [phase, setPhase] = useState<Phase>('loading')
  const [error, setError] = useState('')
  const [session, setSession] = useState<Session | null>(null)
  const [games, setGames] = useState<Game[]>([])
  const [game, setGame] = useState<Game | null>(null)
  const [serverSec, setServerSec] = useState(0)
  const [pendingMs, setPendingMs] = useState(0)
  const [status, setStatus] = useState<Status>('loading')
  const [nudge, setNudge] = useState(false)
  const [notice, setNotice] = useState('')
  const [countdown, setCountdown] = useState(6)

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
    let alive = true
    ;(async () => {
      try {
        const r = await call('')
        if (!alive) return
        if (!r.ok) { setPhase('error'); setError(r.data.message || 'This play link is not valid.'); return }
        setSession(r.data)
        setServerSec(r.data.activeSeconds || 0)
        if (r.data.status === 'completed') { setPhase('done'); return }
        if (r.data.status !== 'pending') { setPhase('error'); setError('This session has expired.'); return }
        setGames((r.data.games || []).map(g => ({ ...g, title: cleanTitle(g.title) })))
        setPhase('pick')
      } catch {
        if (alive) { setPhase('error'); setError('Could not reach the rewards server. Please try again in a minute.') }
      }
    })()
    return () => { alive = false }
  }, [call])

  const required = session?.requiredSeconds || 60
  const shownSec = Math.min(required, serverSec + Math.floor(pendingMs / 1000))
  const cur = session?.currencyName || 'Coins'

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
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
    setGame(null)
    setPhase('pick')
  }

  // Bad or finished link: the public page, with a note on top.
  if (phase === 'error') return <PublicEarn notice={error || 'This play link is not valid.'} initialGames={initialGames} />

  const ring = (size: number, stroke: number, big = false) => (
    <ProgressRing value={shownSec} max={required} size={size} stroke={stroke}>
      <span className={`font-mono font-bold ${big ? 'text-3xl' : 'text-sm'}`}>{shownSec}</span>
      <span className={`text-gray-500 ${big ? 'text-xs mt-1' : 'text-[9px]'}`}>/ {required}s</span>
    </ProgressRing>
  )

  const st = STATUS[status]

  const fancy = phase === 'pick' || phase === 'done' || phase === 'loading'

  return (
    <MotionRoot>
    <main className="relative min-h-screen text-white overflow-x-hidden" style={{ background: fancy ? 'radial-gradient(ellipse 120% 60% at 50% 0%, #1d1440 0%, #0D0D1A 60%)' : '#0D0D1A' }}>
      {/* moving background on the menus only, never while a game runs */}
      {fancy && <><Orbs /><GameBackground celebrate={phase === 'done'} /></>}
      {/* focus target for the activity check */}
      <button ref={pulseRef} tabIndex={-1} aria-hidden="true" className="fixed -left-[9999px] top-0 w-px h-px opacity-0" />

      <Header
        back={phase === 'playing' ? backToList : undefined}
        right={session && phase !== 'done' && phase !== 'loading' ? (
          <span className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full bg-emerald-500/15 text-emerald-300 whitespace-nowrap">
            <Coins size={13} /> +{fmt(session.reward)} {cur}
          </span>
        ) : undefined}
      />

      {phase === 'loading' && (
        <div className="relative z-10 py-32 flex flex-col items-center gap-3 text-gray-400">
          <Loader2 size={28} className="animate-spin text-purple-400" />
          <span className="text-sm">Getting your session ready…</span>
        </div>
      )}

      {phase === 'pick' && session && (
        <div className="relative z-10 max-w-6xl mx-auto px-4 py-6 sm:py-8">
          {/* Session card */}
          <Enter>
          <section className="relative overflow-hidden rounded-3xl border border-purple-500/20 p-5 sm:p-7 mb-8"
            style={{ background: 'radial-gradient(ellipse 80% 120% at 0% 0%, rgba(108,63,232,.28), transparent 60%), radial-gradient(ellipse 60% 100% at 100% 100%, rgba(16,185,129,.16), transparent 60%), rgba(20,20,42,.88)' }}>
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <motion.div initial={{ scale: 0.4, rotate: -90, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={{ delay: 0.15, type: 'spring', stiffness: 160, damping: 14 }}>
                {ring(112, 9, true)}
              </motion.div>
              <div className="flex-1 text-center sm:text-left">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300"><CheckCircle2 size={14} /> Your session is ready</span>
                <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold">Play {required} seconds, earn <span className="text-transparent bg-clip-text" style={{ backgroundImage: 'linear-gradient(90deg,#A78BFA,#34D399)' }}>{fmt(session.reward)} {cur}</span></h1>
                <p className="mt-2 text-sm text-gray-400">
                  {serverSec > 0 ? <>You already have <b className="text-white">{serverSec}s</b>. Pick any game to continue.</> : 'Pick any game below. Switch games any time; your time is kept.'}
                </p>
              </div>
            </div>
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {[
                { Icon: Hand, text: 'Keep tapping or using the keys in the game' },
                { Icon: EyeOff, text: 'Switching tabs or locking the phone pauses the timer' },
                { Icon: Timer, text: 'When the ring is full, the reward is added' },
              ].map(({ Icon, text }, i) => (
                <motion.div key={text} className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 bg-black/20 border border-white/[.06] text-xs text-gray-300"
                  initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 + i * 0.1 }}>
                  <Icon size={15} className="text-purple-300 shrink-0" /> {text}
                </motion.div>
              ))}
            </div>
          </section>
          </Enter>

          <Reveal><h2 className="text-lg font-bold mb-4">Choose a game</h2></Reveal>
          <GameBrowser games={games} onPick={pick} />
        </div>
      )}

      {(phase === 'playing' || phase === 'finishing') && game && session && (
        <div className="max-w-6xl mx-auto px-3 sm:px-4 py-4">
          <div className="flex items-center gap-3 mb-3">
            {ring(52, 5)}
            <div className="flex-1 min-w-0">
              <div className="font-semibold truncate">{game.title}</div>
              <div className={`flex items-center gap-2 text-xs ${phase === 'finishing' ? 'text-emerald-300' : st.tone}`}>
                <span className={`w-2 h-2 rounded-full ${phase === 'finishing' ? 'bg-emerald-400' : st.dot}`} />
                {phase === 'finishing' ? 'Adding your reward…' : st.text}
              </div>
            </div>
            <FullscreenButton />
          </div>

          {/* thin progress bar under the toolbar */}
          <div className="h-1 rounded-full bg-white/[.06] mb-3 overflow-hidden">
            <div className="h-full rounded-full transition-all duration-300" style={{ width: `${(shownSec / required) * 100}%`, background: GRAD }} />
          </div>

          <GameFrame
            ref={iframeRef}
            game={game}
            onLoad={() => { loadedRef.current = true }}
            overlay={<>
              {status !== 'active' && phase === 'playing' && (
                <div className="absolute top-2 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-black/70 backdrop-blur text-white pointer-events-none">
                  {status === 'loading' ? <Loader2 size={13} className="animate-spin" /> : <PauseCircle size={13} className="text-amber-400" />}
                  {st.text}
                </div>
              )}
              {nudge && phase === 'playing' && (
                <button onClick={() => { evidence(); iframeRef.current?.focus() }}
                  className="absolute left-1/2 -translate-x-1/2 bottom-4 flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold bg-amber-400 text-black shadow-[0_8px_30px_rgba(251,191,36,.45)] animate-pulse">
                  <MousePointerClick size={16} /> Still playing? Tap here
                </button>
              )}
            </>}
          />
          {notice && <p className="text-center text-xs text-amber-300 mt-3">{notice}</p>}
        </div>
      )}

      {phase === 'done' && session && (
        <div className="relative z-10 max-w-md mx-auto px-4 py-16">
          <motion.div initial={{ opacity: 0, scale: 0.85, y: 30 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ type: 'spring', stiffness: 160, damping: 16 }}
            className="relative overflow-hidden rounded-3xl border border-emerald-500/25 p-8 text-center"
            style={{ background: 'radial-gradient(ellipse 90% 70% at 50% 0%, rgba(16,185,129,.25), transparent 70%), radial-gradient(ellipse 80% 60% at 50% 100%, rgba(108,63,232,.25), transparent 70%), rgba(20,20,42,.9)' }}>
            <motion.span className="mx-auto w-16 h-16 rounded-2xl grid place-items-center shadow-[0_10px_40px_rgba(16,185,129,.4)]" style={{ background: GRAD }}
              initial={{ scale: 0, rotate: -30 }} animate={{ scale: [0, 1.2, 1], rotate: [-30, 10, 0] }} transition={{ delay: 0.2, duration: 0.7 }}>
              <motion.span animate={{ rotate: [0, -12, 12, 0] }} transition={{ delay: 1, duration: 0.8, repeat: Infinity, repeatDelay: 2 }}>
                <PartyPopper size={30} />
              </motion.span>
            </motion.span>
            <div className="mt-5 text-sm text-gray-400">Reward added</div>
            <motion.h1 initial={{ scale: 0.3, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.45, type: 'spring', stiffness: 260, damping: 12 }}
              className="mt-1 text-5xl font-extrabold text-transparent bg-clip-text" style={{ backgroundImage: 'linear-gradient(90deg,#A78BFA,#34D399)' }}>
              +{fmt(session.reward)}
            </motion.h1>
            <div className="mt-1 text-lg font-semibold">{cur}</div>
            <p className="mt-3 text-sm text-gray-400">Thanks for playing! It&apos;s already in your ViewFi balance.</p>

            {session.platform === 'web' ? (
              <>
                <a href={session.returnUrl} className="relative overflow-hidden mt-7 inline-flex items-center justify-center w-full gap-2 px-6 py-3.5 rounded-xl font-bold text-white hover:brightness-110 transition" style={{ background: GRAD }}>
                  <Shine /><span className="relative">Back to ViewFi</span>
                </a>
                <div className="mt-4 h-1 rounded-full bg-white/[.06] overflow-hidden">
                  <div className="h-full bg-emerald-400/70 transition-all duration-1000 ease-linear" style={{ width: `${(1 - Math.max(0, countdown) / 6) * 100}%` }} />
                </div>
                <p className="mt-2 text-xs text-gray-500">Going back in {Math.max(0, countdown)}…</p>
              </>
            ) : (
              <>
                <a href={session.returnUrl} className="mt-7 inline-flex items-center justify-center w-full gap-2 px-6 py-3.5 rounded-xl font-bold text-white hover:brightness-110 transition" style={{ background: GRAD }}>
                  <Send size={17} /> Back to Telegram
                </a>
                <p className="mt-3 text-xs text-gray-500">You can also just close this page.</p>
              </>
            )}
            <a href={`${VIEWFI_URL}/play`} className="mt-4 block text-xs text-purple-400 hover:text-purple-300">Play another session</a>
          </motion.div>
        </div>
      )}
    </main>
    </MotionRoot>
  )
}
