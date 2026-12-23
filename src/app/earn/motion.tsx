'use client'
import { MotionConfig, motion } from 'framer-motion'

// Animation pieces for the Play & Earn page (same style as the home page and
// /skyswerve: fade-ups, glowing orbs, floating cards).

const EASE = [0.16, 1, 0.3, 1] as const

export function MotionRoot({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>
}

export function Reveal({ children, delay = 0, y = 28, className = '' }: { children: React.ReactNode; delay?: number; y?: number; className?: string }) {
  return (
    <motion.div className={className}
      initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.7, delay, ease: EASE }}>
      {children}
    </motion.div>
  )
}

// Enters right away (for the top of the page).
export function Enter({ children, delay = 0, y = 24, className = '' }: { children: React.ReactNode; delay?: number; y?: number; className?: string }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay, ease: EASE }}>
      {children}
    </motion.div>
  )
}

export function Stagger({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div className={className} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-60px' }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.12 } } }}>
      {children}
    </motion.div>
  )
}

export function StaggerItem({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div className={className}
      variants={{ hidden: { opacity: 0, y: 30, scale: 0.95 }, show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.6, ease: EASE } } }}
      whileHover={{ y: -6, transition: { duration: 0.2 } }}>
      {children}
    </motion.div>
  )
}

// Plain gradients, not CSS blur: animating big blurred boxes took most of the frame time.
export function Orbs() {
  return (
    <div aria-hidden className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
      <motion.div animate={{ scale: [1, 1.2, 1], opacity: [0.18, 0.3, 0.18] }} transition={{ duration: 8, repeat: Infinity }}
        className="absolute -top-32 -left-24 w-[34rem] h-[34rem] rounded-full" style={{ background: 'radial-gradient(closest-side, #6C3FE8, #6C3FE873 45%, transparent)' }} />
      <motion.div animate={{ scale: [1.2, 1, 1.2], opacity: [0.1, 0.22, 0.1] }} transition={{ duration: 10, repeat: Infinity }}
        className="absolute top-1/3 -right-32 w-[30rem] h-[30rem] rounded-full" style={{ background: 'radial-gradient(closest-side, #10B981, #10B98173 45%, transparent)' }} />
      <motion.div animate={{ scale: [1, 1.15, 1], opacity: [0.08, 0.18, 0.08] }} transition={{ duration: 12, repeat: Infinity }}
        className="absolute -bottom-40 left-1/4 w-[36rem] h-[36rem] rounded-full" style={{ background: 'radial-gradient(closest-side, #db2777, #db277773 45%, transparent)' }} />
    </div>
  )
}

// "Play games. / Get paid." — words pop in one by one.
export function HeroTitle() {
  const word = (text: string, i: number, grad = false) => (
    <motion.span key={text} className={`inline-block mr-[0.25em] ${grad ? 'text-transparent bg-clip-text' : ''}`}
      style={grad ? { backgroundImage: 'linear-gradient(90deg,#A78BFA,#34D399,#A78BFA)', backgroundSize: '200% 100%' } : undefined}
      initial={{ opacity: 0, y: 40, rotateX: -60 }}
      animate={grad ? { opacity: 1, y: 0, rotateX: 0, backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'] } : { opacity: 1, y: 0, rotateX: 0 }}
      transition={grad
        ? { opacity: { delay: 0.2 + i * 0.12, duration: 0.6 }, y: { delay: 0.2 + i * 0.12, type: 'spring', stiffness: 200, damping: 16 }, rotateX: { delay: 0.2 + i * 0.12, duration: 0.6 }, backgroundPosition: { duration: 6, repeat: Infinity, ease: 'linear' } }
        : { delay: 0.2 + i * 0.12, type: 'spring', stiffness: 200, damping: 16 }}>
      {text}
    </motion.span>
  )
  return (
    <h1 className="mt-5 text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.05]" style={{ perspective: 600 }} aria-label="Play games. Get paid.">
      <span aria-hidden>{word('Play', 0)}{word('games.', 1)}</span><br />
      <span aria-hidden>{word('Get', 2, true)}{word('paid.', 3, true)}</span>
    </h1>
  )
}

// Collage tile: pops in, then floats on its own rhythm.
export function FloatTile({ children, i, className = '' }: { children: React.ReactNode; i: number; className?: string }) {
  return (
    <motion.div className={className}
      initial={{ opacity: 0, scale: 0.6, rotate: i % 2 ? 10 : -10 }}
      animate={{ opacity: 1, scale: 1, rotate: 0, y: [0, i % 2 ? -10 : 10, 0] }}
      transition={{
        opacity: { delay: 0.4 + i * 0.08, duration: 0.5 },
        scale: { delay: 0.4 + i * 0.08, type: 'spring', stiffness: 220, damping: 15 },
        rotate: { delay: 0.4 + i * 0.08, duration: 0.6 },
        y: { delay: 1.2 + i * 0.2, duration: 4 + (i % 3), repeat: Infinity, ease: 'easeInOut' },
      }}
      whileHover={{ scale: 1.08, zIndex: 10 }}>
      {children}
    </motion.div>
  )
}

// Gentle glow pulse for the main buttons.
export function Glow({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div className={`relative ${className}`} whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
      <motion.span aria-hidden className="absolute inset-0 rounded-xl"
        style={{ background: 'linear-gradient(135deg, #8B5CF6, #10B981)', filter: 'blur(14px)' }}
        animate={{ opacity: [0.25, 0.6, 0.25] }} transition={{ duration: 2.4, repeat: Infinity }} />
      <span className="relative block">{children}</span>
    </motion.div>
  )
}

// A moving shine over a button.
export function Shine() {
  return (
    <motion.span aria-hidden className="absolute inset-y-0 w-10 -skew-x-12 bg-white/25 pointer-events-none"
      initial={{ left: '-30%' }} animate={{ left: ['-30%', '130%'] }}
      transition={{ duration: 1.1, repeat: Infinity, repeatDelay: 2.4, ease: 'easeInOut' }} />
  )
}
