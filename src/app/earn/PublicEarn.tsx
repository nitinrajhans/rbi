'use client'
import { useEffect, useState } from 'react'
import { AlertTriangle, ArrowRight, Coins, Gamepad2, Info, MousePointerClick, Rocket, Send, Smartphone, Timer, Zap } from 'lucide-react'
import { FEED, Game, parseFeed } from './games'
import { FullscreenButton, GameBrowser, GameFrame, GRAD, Header, thumbUrl, VIEWFI_BOT, VIEWFI_URL } from './ui'
import GameBackground from './GameBackground'
import { Enter, FloatTile, Glow, HeroTitle, MotionRoot, Orbs, Reveal, Shine, Stagger, StaggerItem } from './motion'

// /earn for visitors who did not come from the ViewFi app: explains Play &
// Earn, sends them to ViewFi to get paid, and lets them play for free.

const PLAY_URL = `${VIEWFI_URL}/play`

const STEPS = [
  { Icon: Rocket, title: 'Open ViewFi', text: 'Sign in on the ViewFi website or in our Telegram app, then tap Play & Earn.' },
  { Icon: Gamepad2, title: 'Pick any game', text: 'You land here with your session ready. Choose a game and play for one minute.' },
  { Icon: Coins, title: 'Get paid', text: 'When the timer is full, sikka are added to your ViewFi balance automatically.' },
]

export default function PublicEarn({ notice, initialGames = [] }: { notice?: string; initialGames?: Game[] }) {
  const [games, setGames] = useState<Game[]>(initialGames)
  const [loading, setLoading] = useState(initialGames.length === 0)
  const [game, setGame] = useState<Game | null>(null)

  // The server normally sends the list with the page; fetch it only if not.
  useEffect(() => {
    if (initialGames.length) return
    let alive = true
    fetch(FEED, { cache: 'no-store' })
      .then(r => r.json())
      .then(list => { if (alive) setGames(parseFeed(list)) })
      .catch(() => {})
      .finally(() => { if (alive) setLoading(false) })
    return () => { alive = false }
  }, [initialGames.length])

  const pick = (g: Game) => { setGame(g); window.scrollTo({ top: 0 }) }

  // Free play: just the game, with a reminder how to get paid.
  if (game) {
    return (
      <main className="min-h-screen text-white" style={{ background: '#0D0D1A' }}>
        <Header back={() => setGame(null)} right={
          <a href={PLAY_URL} className="text-xs font-bold px-3 py-1.5 rounded-full text-white whitespace-nowrap" style={{ background: GRAD }}>Earn</a>
        } />
        <div className="max-w-6xl mx-auto px-3 sm:px-4 py-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="flex-1 min-w-0">
              <div className="font-semibold truncate">{game.title}</div>
              <div className="text-xs text-gray-500">Free play · this game does not earn sikka</div>
            </div>
            <FullscreenButton />
          </div>
          <GameFrame game={game} />
          <a href={PLAY_URL} className="mt-4 flex items-center gap-3 rounded-2xl p-4 border border-emerald-500/25 bg-emerald-500/[.07] hover:bg-emerald-500/[.12] transition">
            <Coins size={22} className="text-emerald-400 shrink-0" />
            <span className="flex-1 text-sm text-gray-300">Want to get paid for this? Open <b className="text-white">Play &amp; Earn</b> in ViewFi and every minute of play earns sikka.</span>
            <ArrowRight size={18} className="text-emerald-400 shrink-0" />
          </a>
        </div>
      </main>
    )
  }

  const collage = games.slice(0, 6)

  return (
    <MotionRoot>
    <main className="relative min-h-screen text-white overflow-x-hidden" style={{ background: 'radial-gradient(ellipse 120% 60% at 50% 0%, #1d1440 0%, #0D0D1A 60%)' }}>
      <Orbs />
      <GameBackground />
      <Header right={
        <a href={PLAY_URL} className="text-xs font-bold px-3 py-1.5 rounded-full text-white whitespace-nowrap" style={{ background: GRAD }}>Start earning</a>
      } />

      <div className="relative z-10">
      {notice && (
        <div className="max-w-6xl mx-auto px-4 pt-5">
          <div className="flex items-start gap-3 rounded-2xl p-4 border border-amber-500/30 bg-amber-500/[.08] text-sm text-amber-100">
            <AlertTriangle size={18} className="text-amber-400 shrink-0 mt-0.5" />
            <div className="flex-1">{notice} <a href={PLAY_URL} className="font-semibold underline underline-offset-2">Start a new session</a></div>
          </div>
        </div>
      )}

      {/* Hero */}
      <section className="relative">
        <div className="relative max-w-6xl mx-auto px-4 pt-12 pb-10 sm:pt-20 sm:pb-16 grid lg:grid-cols-2 gap-10 items-center">
          <div className="text-center lg:text-left">
            <Enter delay={0.05}>
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold border border-purple-500/30 bg-purple-500/10 text-purple-300">
                <Zap size={13} className="animate-pulse" /> Powered by ViewFi
              </span>
            </Enter>
            <HeroTitle />
            <Enter delay={0.7}>
              <p className="mt-5 text-base sm:text-lg text-gray-400 max-w-xl mx-auto lg:mx-0">
                Hundreds of free HTML5 games, no download. Start from the ViewFi app and every minute you play adds sikka to your balance.
              </p>
            </Enter>
            <Enter delay={0.85} className="mt-8 flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
              <Glow>
                <a href={PLAY_URL} className="relative overflow-hidden flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-bold text-white hover:brightness-110 transition" style={{ background: GRAD }}>
                  <Shine /><span className="relative">Start earning on ViewFi</span> <ArrowRight size={18} className="relative" />
                </a>
              </Glow>
              <a href="#games" className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-semibold border border-white/15 bg-[#0D0D1A]/60 hover:border-purple-500/60 hover:bg-white/[.05] transition">
                <Gamepad2 size={18} /> Play for free
              </a>
            </Enter>
            <Enter delay={1}>
              <a href={VIEWFI_BOT} className="mt-4 inline-flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-300 transition">
                <Send size={13} /> Also in Telegram: @ViewFiBot
              </a>
            </Enter>
          </div>

          {/* Game collage */}
          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <div className="grid grid-cols-3 gap-3 rotate-[-4deg]">
              {(collage.length ? collage : Array.from({ length: 6 }).map(() => null)).map((g, i) => (
                <div key={g ? g.slug : i} className={i % 2 ? 'translate-y-6' : ''}>
                  <FloatTile i={i} className="aspect-[4/3] rounded-2xl overflow-hidden border border-white/10 bg-white/[.04] shadow-[0_15px_40px_-10px_rgba(0,0,0,.6)]">
                    {g && <img src={thumbUrl(g.slug)} alt="" className="w-full h-full object-cover" />}
                  </FloatTile>
                </div>
              ))}
            </div>
            <div className="absolute -bottom-4 left-4 sm:left-8 flex items-center gap-3 px-4 py-3 rounded-2xl glass-strong shadow-xl animate-float">
              <span className="w-9 h-9 rounded-xl grid place-items-center" style={{ background: GRAD }}><Timer size={18} /></span>
              <div className="leading-tight">
                <div className="text-sm font-bold">1 minute of play</div>
                <div className="text-xs text-emerald-400 font-semibold">= sikka in your wallet</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-6xl mx-auto px-4 py-10">
        <Reveal><h2 className="text-2xl sm:text-3xl font-bold text-center">How it works</h2></Reveal>
        <Stagger className="mt-8 grid sm:grid-cols-3 gap-4">
          {STEPS.map(({ Icon, title, text }, i) => (
            <StaggerItem key={title} className="h-full">
              <div className="group relative h-full rounded-3xl p-6 border border-white/10 bg-[#14142a]/85 sm:bg-[#14142a]/60 sm:backdrop-blur-md hover:border-purple-500/40 transition-colors">
                <span className="absolute top-5 right-5 font-mono text-4xl font-extrabold text-white/[.07] group-hover:text-purple-400/20 transition-colors">{i + 1}</span>
                <span className="w-11 h-11 rounded-xl grid place-items-center transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110" style={{ background: GRAD }}><Icon size={20} /></span>
                <h3 className="mt-4 font-bold">{title}</h3>
                <p className="mt-1.5 text-sm text-gray-400 leading-relaxed">{text}</p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
        <div className="mt-4 flex items-start gap-2 justify-center text-xs text-gray-500 text-center">
          <MousePointerClick size={14} className="shrink-0 mt-0.5" />
          The timer only runs while you are really playing. It pauses if you stop, switch tabs or lock your phone.
        </div>
      </section>

      {/* Games */}
      <section id="games" className="max-w-6xl mx-auto px-4 py-10 scroll-mt-16">
        <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold">Play for free</h2>
            <p className="mt-1 text-sm text-gray-400">Try any game right now. To earn while you play, start from <a href={PLAY_URL} className="text-purple-400 hover:text-purple-300 underline underline-offset-2">ViewFi</a>.</p>
          </div>
          {!loading && games.length > 0 && <span className="text-xs text-gray-500">{games.length} games</span>}
        </Reveal>
        <GameBrowser games={games} onPick={pick} loading={loading} />
      </section>

      {/* Sky Swerve */}
      <Reveal className="max-w-6xl mx-auto px-4 py-10">
        <a href="/skyswerve" className="group flex flex-col sm:flex-row items-center gap-5 rounded-3xl p-6 sm:p-8 overflow-hidden relative border border-orange-500/20"
          style={{ background: 'linear-gradient(135deg, rgba(249,115,22,.16), rgba(219,39,119,.16)), rgba(13,13,26,.85)' }}>
          <img src="/skyswerve/icon.png" alt="" width={80} height={80} className="w-20 h-20 rounded-[20px] shrink-0 shadow-[0_10px_30px_rgba(219,39,119,.35)]" />
          <div className="flex-1 text-center sm:text-left">
            <div className="text-xs font-semibold text-orange-400 flex items-center gap-1.5 justify-center sm:justify-start"><Smartphone size={13} /> Our Android game</div>
            <h3 className="mt-1 text-xl font-bold">Sky Swerve — dodge the missiles</h3>
            <p className="mt-1 text-sm text-gray-400">Fly a paper plane, outturn homing missiles and collect coins after every round.</p>
          </div>
          <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm text-white group-hover:brightness-110 transition" style={{ background: 'linear-gradient(135deg,#f97316,#db2777)' }}>
            Get the app <ArrowRight size={16} />
          </span>
        </a>
      </Reveal>

      <footer className="border-t border-purple-500/10 mt-6 py-8 px-4 text-center">
        <div className="flex items-center justify-center gap-1.5 text-xs text-gray-600"><Info size={13} /> Games are provided by GameMonetize. Rewards are paid by ViewFi.</div>
        <div className="mt-2 font-mono text-xs text-gray-700 tracking-widest">RADICAL BROTHERS INC.</div>
      </footer>
      </div>
    </main>
    </MotionRoot>
  )
}
