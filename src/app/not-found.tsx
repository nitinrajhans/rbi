import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Page not found | Radical Brothers Inc.',
  robots: { index: false },
}

const LINKS = [
  { href: '/', label: 'Home', text: 'Radical Brothers Inc.' },
  { href: '/earn', label: 'Play & Earn', text: 'Free games that pay sikka' },
  { href: '/skyswerve', label: 'Sky Swerve', text: 'Our Android game' },
]

export default function NotFound() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-5 py-16 text-center text-white"
      style={{ background: 'radial-gradient(ellipse 80% 60% at 50% 30%, rgba(108,63,232,0.18) 0%, #0D0D1A 70%)' }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo-light.svg" alt="Radical Brothers Inc." width={64} height={57} />
      <p className="mt-6 font-mono text-xs tracking-[6px] text-purple-400">ERROR 404</p>
      <h1 className="mt-3 text-4xl sm:text-5xl font-black">This page doesn&apos;t exist.</h1>
      <p className="mt-4 max-w-md text-gray-400">The link may be old or mistyped. Try one of these:</p>
      <div className="mt-8 grid w-full max-w-2xl grid-cols-1 sm:grid-cols-3 gap-4">
        {LINKS.map(l => (
          <Link key={l.href} href={l.href}
            className="glass-strong rounded-2xl p-5 hover:border-purple-500/50 hover:-translate-y-1 transition">
            <div className="font-bold">{l.label}</div>
            <div className="mt-1 text-sm text-gray-400">{l.text}</div>
          </Link>
        ))}
      </div>
    </main>
  )
}
