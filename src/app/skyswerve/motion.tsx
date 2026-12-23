'use client'
import { MotionConfig, motion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'
import { Download } from 'lucide-react'

// Animation pieces for the Sky Swerve page, in the style of the home page
// (framer-motion: fade-ups, glowing orbs, parallax, floating cards).

const EASE = [0.16, 1, 0.3, 1] as const

// Follows the visitor's "reduce motion" setting for everything inside.
export function MotionRoot({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>
}

// Fades and slides in when scrolled into view.
export function Reveal({ children, delay = 0, y = 28, x = 0, className = '' }: { children: React.ReactNode; delay?: number; y?: number; x?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y, x }}
      whileInView={{ opacity: 1, y: 0, x: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.7, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  )
}

// A grid whose items pop in one after another.
export function Stagger({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-60px' }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.08 } } }}
    >
      {children}
    </motion.div>
  )
}

export function StaggerItem({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0, y: 24, scale: 0.96 },
        show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.55, ease: EASE } },
      }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
    >
      {children}
    </motion.div>
  )
}

// Soft glowing orbs, like the home page hero.
// Plain gradients, not CSS blur: animating big blurred boxes took most of the frame time.
export function Orbs() {
  return (
    <div aria-hidden className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
      <motion.div animate={{ scale: [1, 1.2, 1], opacity: [0.16, 0.28, 0.16] }} transition={{ duration: 8, repeat: Infinity }}
        className="absolute -top-24 -left-24 w-[32rem] h-[32rem] rounded-full" style={{ background: 'radial-gradient(closest-side, #f97316, #f9731673 45%, transparent)' }} />
      <motion.div animate={{ scale: [1.2, 1, 1.2], opacity: [0.12, 0.24, 0.12] }} transition={{ duration: 10, repeat: Infinity }}
        className="absolute top-1/3 -right-32 w-[30rem] h-[30rem] rounded-full" style={{ background: 'radial-gradient(closest-side, #db2777, #db277773 45%, transparent)' }} />
      <motion.div animate={{ scale: [1, 1.15, 1], opacity: [0.1, 0.2, 0.1] }} transition={{ duration: 12, repeat: Infinity }}
        className="absolute -bottom-32 left-1/4 w-[34rem] h-[34rem] rounded-full" style={{ background: 'radial-gradient(closest-side, #6C3FE8, #6C3FE873 45%, transparent)' }} />
    </div>
  )
}

// The banner: slow zoom, parallax while scrolling, and a light sweep.
export function HeroBanner() {
  const ref = useRef<HTMLElement | null>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '18%'])
  return (
    <motion.section
      ref={ref}
      initial={{ opacity: 0, scale: 0.96, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.9, ease: EASE }}
      className="relative overflow-hidden rounded-3xl border border-white/10 aspect-[1024/500] shadow-[0_30px_80px_-20px_rgba(219,39,119,.35)]"
    >
      <motion.img
        src="/skyswerve/banner.jpg"
        alt="Sky Swerve: a paper plane escaping homing missiles over a sunset sky"
        style={{ y }}
        animate={{ scale: [1.04, 1.12, 1.04] }}
        transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute inset-0 w-full h-full object-cover"
      />
      <motion.div
        aria-hidden
        className="absolute inset-y-0 w-1/3 -skew-x-12"
        style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,.18), transparent)' }}
        initial={{ left: '-40%' }}
        animate={{ left: ['-40%', '140%'] }}
        transition={{ duration: 1.6, delay: 1, repeat: Infinity, repeatDelay: 5, ease: 'easeInOut' }}
      />
      <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(13,13,26,0) 35%, rgba(13,13,26,.92) 100%)' }} />
    </motion.section>
  )
}

// The app icon: floats, with a pulsing glow ring.
export function FloatingIcon() {
  return (
    <motion.div
      className="relative shrink-0"
      initial={{ opacity: 0, scale: 0.5, rotate: -20 }}
      animate={{ opacity: 1, scale: 1, rotate: 0 }}
      transition={{ delay: 0.35, type: 'spring', stiffness: 180, damping: 14 }}
    >
      <motion.span aria-hidden className="absolute inset-0 rounded-[22px]" style={{ background: 'linear-gradient(135deg, #f97316, #db2777)' }}
        animate={{ scale: [1, 1.35], opacity: [0.5, 0] }} transition={{ duration: 2, repeat: Infinity, ease: 'easeOut' }} />
      <motion.img src="/skyswerve/icon.png" alt="Sky Swerve" width={96} height={96}
        className="relative w-24 h-24 rounded-[22px]" style={{ boxShadow: '0 10px 30px rgba(219,39,119,.35)' }}
        animate={{ y: [0, -8, 0], rotate: [0, -3, 0] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }} />
    </motion.div>
  )
}

// Title letters drop in one by one.
export function LetterTitle({ text, className = '' }: { text: string; className?: string }) {
  return (
    <h1 className={className} aria-label={text}>
      {text.split('').map((ch, i) => (
        <motion.span key={i} aria-hidden className="inline-block"
          initial={{ opacity: 0, y: -30, rotate: -12 }}
          animate={{ opacity: 1, y: 0, rotate: 0 }}
          transition={{ delay: 0.5 + i * 0.05, type: 'spring', stiffness: 260, damping: 16 }}>
          {ch === ' ' ? '\u00A0' : ch}
        </motion.span>
      ))}
    </h1>
  )
}

// Download button with a moving shine and a gentle pulse.
export function DownloadButton({ href, big = false }: { href: string; big?: boolean }) {
  return (
    <motion.a
      href={href}
      download="SkySwerve.apk"
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.96 }}
      animate={{ boxShadow: ['0 8px 24px rgba(219,39,119,.30)', '0 8px 40px rgba(249,115,22,.55)', '0 8px 24px rgba(219,39,119,.30)'] }}
      transition={{ boxShadow: { duration: 2.4, repeat: Infinity } }}
      className={`relative overflow-hidden inline-flex items-center justify-center gap-2 rounded-xl font-bold text-white ${big ? 'px-6 py-3.5 text-base' : 'px-5 py-3 text-sm'}`}
      style={{ background: 'linear-gradient(135deg, #f97316, #db2777)' }}
    >
      <motion.span aria-hidden className="absolute inset-y-0 w-10 -skew-x-12 bg-white/30"
        initial={{ left: '-30%' }} animate={{ left: ['-30%', '130%'] }}
        transition={{ duration: 1.1, repeat: Infinity, repeatDelay: 2.2, ease: 'easeInOut' }} />
      <motion.span className="relative" animate={{ y: [0, 3, 0] }} transition={{ duration: 1.4, repeat: Infinity }}>
        <Download size={big ? 20 : 18} />
      </motion.span>
      <span className="relative">Download APK</span>
    </motion.a>
  )
}

// Screenshots as a fan of phones that float and straighten on hover.
const FAN = [
  { rotate: -9, y: 18, z: 0, float: 0 },
  { rotate: 0, y: 0, z: 10, float: 0.6 },
  { rotate: 9, y: 18, z: 0, float: 1.2 },
]
export function ShotFan({ shots }: { shots: { src: string; alt: string }[] }) {
  return (
    <div className="flex justify-center items-start py-6" aria-label="Screenshots">
      {shots.map((s, i) => {
        const f = FAN[i % FAN.length]
        return (
          <motion.div key={s.src}
            className="relative w-[31%] max-w-[210px] -mx-[2%] sm:mx-2"
            style={{ zIndex: f.z }}
            initial={{ opacity: 0, y: 80, rotate: 0 }}
            whileInView={{ opacity: 1, y: f.y, rotate: f.rotate }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ delay: i * 0.12, type: 'spring', stiffness: 90, damping: 14 }}
            whileHover={{ rotate: 0, scale: 1.06, zIndex: 20, transition: { duration: 0.25 } }}
          >
            <motion.img src={s.src} alt={s.alt} loading="lazy" width={360} height={640}
              animate={{ y: [0, -10, 0] }} transition={{ duration: 5, delay: f.float, repeat: Infinity, ease: 'easeInOut' }}
              className="w-full aspect-[9/16] rounded-2xl border-4 border-[#1c1c2e] shadow-[0_20px_50px_-10px_rgba(0,0,0,.7)]" />
          </motion.div>
        )
      })}
    </div>
  )
}

// Numbered steps: each slides in, and the line between them draws itself.
export function Steps({ items }: { items: { title: string; text: React.ReactNode }[] }) {
  return (
    <ol className="relative grid gap-5">
      <motion.span aria-hidden className="absolute left-[13px] top-3 bottom-3 w-px origin-top bg-gradient-to-b from-orange-500/60 to-pink-500/10"
        initial={{ scaleY: 0 }} whileInView={{ scaleY: 1 }} viewport={{ once: true }} transition={{ duration: 1.2, ease: EASE }} />
      {items.map((s, i) => (
        <motion.li key={s.title} className="relative flex gap-3 items-start"
          initial={{ opacity: 0, x: -18 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: '-40px' }}
          transition={{ delay: 0.15 + i * 0.15, duration: 0.5, ease: EASE }}>
          <motion.span className="w-7 h-7 shrink-0 rounded-full grid place-items-center text-[13px] font-extrabold text-white"
            style={{ background: 'linear-gradient(135deg, #f97316, #db2777)' }}
            initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }}
            transition={{ delay: 0.25 + i * 0.15, type: 'spring', stiffness: 300, damping: 15 }}>
            {i + 1}
          </motion.span>
          <div>
            <strong className="block text-sm">{s.title}</strong>
            <p className="mt-1 text-[13px] leading-relaxed text-gray-400 [&_b]:text-gray-200">{s.text}</p>
          </div>
        </motion.li>
      ))}
    </ol>
  )
}

// Small looping paper plane for headings and the final call to action.
export function LoopPlane({ className = '' }: { className?: string }) {
  return (
    <motion.svg aria-hidden viewBox="0 0 32 32" className={className}
      animate={{ x: [0, 6, 0, -6, 0], y: [0, -5, 0, 5, 0], rotate: [0, 8, 0, -8, 0] }}
      transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}>
      <path d="M30 4 2 14l9 3 2 9 4-6 7 5z" fill="#f5f3ff" />
      <path d="M30 4 11 17l2 9 4-6z" fill="#c4b5fd" />
    </motion.svg>
  )
}
