'use client'
import { forwardRef, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, Maximize2, Play, Search } from 'lucide-react'

// Shared pieces of the Play & Earn page.

import type { Game } from './games'
export type { Game }

export const VIEWFI_URL = (process.env.NEXT_PUBLIC_MINIFAUCET_URL || 'https://viewfi.radicalbrothers.in').replace(/\/+$/, '')
export const VIEWFI_BOT = 'https://t.me/ViewFiBot'
export const GRAD = 'linear-gradient(135deg, #8B5CF6 0%, #6C3FE8 45%, #10B981 100%)'

export const gameUrl = (slug: string) => `https://html5.gamemonetize.co/${slug}/`
export const thumbUrl = (slug: string) => `https://img.gamemonetize.com/${slug}/512x384.jpg`
export const fmt = (n: number) => (Math.round(n * 100) / 100).toLocaleString()

export function Header({ right, back }: { right?: React.ReactNode; back?: () => void }) {
  return (
    <header className="sticky top-0 z-40 glass-strong">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
        {back ? (
          <button onClick={back} className="flex items-center gap-2 text-sm text-gray-300 hover:text-white transition">
            <ArrowLeft size={16} /> Games
          </button>
        ) : (
          <a href="/" className="flex items-center gap-2 min-w-0">
            <img src="/logo-light.svg" alt="Radical Brothers Inc." width={28} height={28} />
            <span className="font-mono text-xs tracking-[3px] text-gray-300 hidden sm:inline">RADICAL BROTHERS</span>
          </a>
        )}
        <span className="flex items-center gap-2 font-semibold text-sm">
          <span className="w-6 h-6 rounded-lg grid place-items-center" style={{ background: GRAD }}><Play size={12} fill="white" /></span>
          Play &amp; Earn
        </span>
        <div className="min-w-[60px] flex justify-end">{right}</div>
      </div>
    </header>
  )
}

export function ProgressRing({ value, max, size = 56, stroke = 5, children }: { value: number; max: number; size?: number; stroke?: number; children?: React.ReactNode }) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const p = Math.max(0, Math.min(1, max ? value / max : 0))
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id={`ring-${size}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#8B5CF6" /><stop offset="100%" stopColor="#10B981" />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,.08)" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={`url(#ring-${size})`} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - p)} style={{ transition: 'stroke-dashoffset .35s ease' }} />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center leading-none">{children}</div>
    </div>
  )
}

export function GameBrowser({ games, onPick, loading }: { games: Game[]; onPick: (g: Game) => void; loading?: boolean }) {
  const [category, setCategory] = useState('All')
  const [q, setQ] = useState('')
  const categories = useMemo(() => {
    const count = new Map<string, number>()
    games.forEach(g => { if (g.category) count.set(g.category, (count.get(g.category) || 0) + 1) })
    return ['All', ...Array.from(count.entries()).sort((a, b) => b[1] - a[1]).map(e => e[0]).slice(0, 12)]
  }, [games])
  const shown = games.filter(g => (category === 'All' || g.category === category) && (!q || g.title.toLowerCase().includes(q.toLowerCase())))

  return (
    <div>
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center mb-4">
        <div className="relative sm:w-64">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search games"
            className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white/[.04] border border-white/10 text-sm outline-none focus:border-purple-500/60 placeholder:text-gray-500" />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1 flex-1" style={{ scrollbarWidth: 'none' }}>
          {categories.map(c => (
            <button key={c} onClick={() => setCategory(c)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition ${category === c ? 'text-white border-transparent' : 'border-white/10 text-gray-400 hover:text-white hover:border-purple-500/50'}`}
              style={category === c ? { background: GRAD } : undefined}>
              {c}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {Array.from({ length: 8 }).map((_, i) => <div key={i} className="aspect-[4/3] rounded-2xl bg-white/[.04] animate-pulse" />)}
        </div>
      ) : shown.length === 0 ? (
        <div className="py-16 text-center text-gray-500 text-sm">{games.length ? 'No game matches your search.' : 'No games right now. Please try again in a few minutes.'}</div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {shown.map((g, i) => (
            <motion.button key={g.slug} onClick={() => onPick(g)}
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, margin: '-30px' }}
              transition={{ duration: 0.45, delay: (i % 4) * 0.06, ease: [0.16, 1, 0.3, 1] }}
              whileHover={{ y: -5 }}
              whileTap={{ scale: 0.97 }}
              className="group text-left rounded-2xl overflow-hidden bg-[#14142a]/85 border border-white/[.07] hover:border-purple-500/50 hover:shadow-[0_12px_30px_rgba(108,63,232,.3)] transition-[border-color,box-shadow] duration-200">
              <div className="relative aspect-[4/3] bg-black/40 overflow-hidden">
                <img src={thumbUrl(g.slug)} alt="" loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/35 transition grid place-items-center">
                  <span className="w-11 h-11 rounded-full grid place-items-center opacity-0 group-hover:opacity-100 scale-75 group-hover:scale-100 transition" style={{ background: GRAD }}>
                    <Play size={18} fill="white" />
                  </span>
                </div>
                {g.category && <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-black/60 text-gray-200 backdrop-blur">{g.category}</span>}
              </div>
              <div className="px-3 py-2.5">
                <div className="text-sm font-semibold truncate">{g.title}</div>
              </div>
            </motion.button>
          ))}
        </div>
      )}
    </div>
  )
}

type FrameProps = {
  game: Game
  onLoad?: () => void
  overlay?: React.ReactNode
}

// Full screen for the game frame (the toolbar button calls this).
export function toggleFullscreen() {
  const el = document.getElementById('pe-game-wrap')
  if (!el) return
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
  else el.requestFullscreen?.().catch(() => {})
}

export function FullscreenButton() {
  return (
    <button onClick={toggleFullscreen} title="Full screen"
      className="hidden sm:grid w-9 h-9 rounded-xl place-items-center border border-white/10 text-gray-300 hover:text-white hover:border-purple-500/50 transition">
      <Maximize2 size={15} />
    </button>
  )
}

// The game iframe in a frame sized to the game.
export const GameFrame = forwardRef<HTMLIFrameElement, FrameProps>(function GameFrame({ game, onLoad, overlay }, ref) {
  const ratio = game.w && game.h ? game.w / game.h : 4 / 3
  return (
    <div id="pe-game-wrap" className="relative rounded-2xl overflow-hidden border border-purple-500/25 bg-black mx-auto shadow-[0_20px_60px_rgba(0,0,0,.5)]"
      style={{ width: '100%', maxWidth: `min(100%, calc((100vh - 190px) * ${ratio}))`, aspectRatio: `${ratio}`, maxHeight: 'calc(100vh - 190px)' }}>
      <iframe
        ref={ref}
        key={game.slug}
        src={gameUrl(game.slug)}
        title={game.title}
        className="absolute inset-0 w-full h-full"
        allow="autoplay; fullscreen; gamepad; clipboard-write"
        allowFullScreen
        // No allow-top-navigation: an in-game ad click must not take this
        // page (and a running session) away. Ads still open in a new tab.
        sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-forms allow-pointer-lock allow-orientation-lock allow-presentation"
        onLoad={onLoad}
      />
      {overlay}
    </div>
  )
})
