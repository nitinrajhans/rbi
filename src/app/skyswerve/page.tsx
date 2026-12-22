import type { Metadata } from 'next'
import {
  ArrowLeft, Clock, Coins, Crosshair, Download, Flame, Gamepad2, Info, Pointer,
  RefreshCw, ShieldCheck, Sparkles, Star, Trophy, Tv, Wallet, Zap,
} from 'lucide-react'
import AndroidNote from './AndroidNote'

// Sky Swerve: our Android game. Same content as the ViewFi /skyswerve page.
// The APK itself is served by the ViewFi site, so a new version only has to be
// uploaded there.
const APK_URL = 'https://viewfi.radicalbrothers.in/downloads/SkySwerve.apk'
const APP = { version: '1.0', size: '16 MB', android: 'Android 8.0 or newer' }

export const metadata: Metadata = {
  title: 'Sky Swerve — Missile Dodge for Android | Radical Brothers Inc.',
  description: 'Fly a paper plane, outturn homing missiles and make them crash into each other. Free Android game by Radical Brothers. Watch a short video after a round to collect coins.',
  openGraph: {
    title: 'Sky Swerve — Missile Dodge',
    description: 'Fly a paper plane, outturn homing missiles and make them crash. Free Android game.',
    images: ['/skyswerve/banner.jpg'],
    type: 'website',
  },
  icons: { icon: '/skyswerve/icon.png' },
}

const FEATURES = [
  { Icon: Pointer, title: 'One-touch controls', text: 'Hold the left side of the screen to turn left, the right side to turn right.' },
  { Icon: Crosshair, title: 'Outsmart the missiles', text: 'Your paper plane turns tighter than any missile. Swerve late and they fly past.' },
  { Icon: Zap, title: 'Crash them together', text: 'Trick two missiles into hitting each other for bonus points.' },
  { Icon: Star, title: 'Golden stars', text: 'Fly through the stars for extra points.' },
  { Icon: Flame, title: 'Harder every second', text: 'More missiles join the chase the longer you stay in the air.' },
  { Icon: Trophy, title: 'Beat your best', text: 'Short rounds and a best score to beat. Good for a quick break.' },
  { Icon: Tv, title: 'Watch and collect', text: 'After a round, watch one short video to collect coins.' },
  { Icon: Wallet, title: 'Withdraw to FaucetPay', text: 'Cash out your coins in LTC, BTC, ETH or USDT.' },
]

const SHOTS = [
  { src: '/skyswerve/shot1.jpg', alt: 'Title screen: tap to fly' },
  { src: '/skyswerve/shot2.jpg', alt: 'A paper plane swerving between missiles' },
  { src: '/skyswerve/shot3.jpg', alt: 'Game over screen with the score and coin button' },
]

const INSTALL = [
  { title: 'Download the APK', text: <>Tap <b>Download APK</b>. If your browser warns that the file may be harmful, tap <b>Download anyway</b>. The file comes straight from our site.</> },
  { title: 'Open the file', text: <>Tap the finished download in your notifications, or find <b>SkySwerve.apk</b> in your <b>Downloads</b> or <b>Files</b> app.</> },
  { title: 'Allow the install', text: <>Android asks once: tap <b>Settings</b>, switch on <b>Allow from this source</b> for your browser, then go back.</> },
  { title: 'Install and play', text: <>Tap <b>Install</b>, then <b>Open</b>. If Play Protect asks, choose <b>Install anyway</b>. You&apos;ll find Sky Swerve on your home screen.</> },
]

const PLAY = [
  { title: 'Tap to fly', text: <>Hold left or right to turn. Dodge the missiles for as long as you can. Playing is free and needs no account.</> },
  { title: 'Collect coins after a round', text: <>On the game over screen, tap <b>Collect coins</b>, sign in with Google (18+) and watch one short video.</> },
  { title: 'Watch your balance grow', text: <>Open <b>My profile</b> in the app to see your coins. 10,000 coins are worth $1. A video&apos;s coins depend on what the advertiser pays.</> },
  { title: 'Withdraw', text: <>From 10,000 coins, withdraw to your FaucetPay account in LTC, BTC, ETH or USDT, about 3 days after the video.</> },
]

const NOTES = [
  { Icon: Clock, text: <><b>Withdrawals open soon.</b> Until then, your coins are saved to your account and nothing is lost.</> },
  { Icon: Coins, text: <>Sky Swerve coins stay in the Sky Swerve app. They are separate from your ViewFi balance.</> },
  { Icon: ShieldCheck, text: <>Sign-in is only needed for coins. You can delete your account any time from <b>My profile</b> in the app.</> },
  { Icon: RefreshCw, text: <>New versions are posted on this page. Download again and install over the old one; your account stays.</> },
]

const GRAD = 'linear-gradient(135deg, #f97316, #db2777)'

function DownloadButton({ big = false }: { big?: boolean }) {
  return (
    <a
      href={APK_URL}
      download="SkySwerve.apk"
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-bold text-white transition hover:brightness-110 ${big ? 'px-6 py-3.5 text-base' : 'px-5 py-3 text-sm'}`}
      style={{ background: GRAD, boxShadow: '0 8px 24px rgba(219,39,119,.3)' }}
    >
      <Download size={big ? 20 : 18} /> Download APK
    </a>
  )
}

function Steps({ items }: { items: { title: string; text: React.ReactNode }[] }) {
  return (
    <ol className="grid gap-4">
      {items.map((s, i) => (
        <li key={s.title} className="flex gap-3 items-start">
          <span className="w-7 h-7 shrink-0 rounded-full grid place-items-center text-[13px] font-extrabold text-orange-400 bg-orange-500/15">{i + 1}</span>
          <div>
            <strong className="block text-sm">{s.title}</strong>
            <p className="mt-1 text-[13px] leading-relaxed text-gray-400 [&_b]:text-gray-200">{s.text}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}

function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <section className={`glass rounded-3xl p-5 sm:p-7 ${className}`}>{children}</section>
}

function Heading({ Icon, children }: { Icon: typeof Info; children: React.ReactNode }) {
  return (
    <h2 className="flex items-center gap-2 text-lg font-bold mb-4">
      <Icon size={20} className="text-orange-400" /> {children}
    </h2>
  )
}

export default function SkySwervePage() {
  return (
    <main className="min-h-screen text-white" style={{ background: '#0D0D1A' }}>
      <header className="sticky top-0 z-30 glass-strong">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
          <a href="/" className="flex items-center gap-2 min-w-0 text-gray-300 hover:text-white transition">
            <ArrowLeft size={16} />
            <img src="/logo-light.svg" alt="Radical Brothers Inc." width={28} height={28} />
            <span className="font-mono text-xs tracking-[3px] hidden sm:inline">RADICAL BROTHERS</span>
          </a>
          <span className="flex items-center gap-2 font-semibold text-sm">
            <img src="/skyswerve/icon.png" alt="" width={22} height={22} className="rounded-md" /> Sky Swerve
          </span>
          <a href={APK_URL} download="SkySwerve.apk" className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full text-white" style={{ background: GRAD }}>
            <Download size={14} /> Get
          </a>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-8 sm:py-12 grid gap-6">
        {/* Hero */}
        <section className="relative overflow-hidden rounded-3xl border border-white/10">
          <img src="/skyswerve/banner.jpg" alt="Sky Swerve: a paper plane escaping homing missiles over a sunset sky" className="w-full aspect-[1024/500] object-cover" />
          <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(13,13,26,0) 35%, rgba(13,13,26,.92) 100%)' }} />
        </section>

        <Card className="-mt-12 sm:-mt-10 relative z-10 mx-0 sm:mx-6">
          <div className="flex flex-col sm:flex-row gap-5 items-center sm:items-start text-center sm:text-left">
            <img src="/skyswerve/icon.png" alt="Sky Swerve" width={96} height={96} className="w-24 h-24 rounded-[22px] shrink-0" style={{ boxShadow: '0 10px 30px rgba(219,39,119,.35)' }} />
            <div className="flex-1 min-w-0">
              <h1 className="text-3xl sm:text-4xl font-extrabold">Sky Swerve</h1>
              <p className="mt-1 text-sm font-semibold text-orange-400">Missile Dodge · an Android game by Radical Brothers</p>
              <p className="mt-3 text-sm sm:text-base leading-relaxed text-gray-400">
                Fly a paper plane, outturn homing missiles and make them crash into each other. Watch a short video after a round to collect coins.
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-2">
                <DownloadButton big />
                <span className="text-xs text-gray-500">Version {APP.version} · {APP.size} · {APP.android}</span>
              </div>
              <AndroidNote />
            </div>
          </div>
        </Card>

        <Card>
          <Heading Icon={Sparkles}>What&apos;s inside</Heading>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {FEATURES.map(({ Icon, title, text }) => (
              <div key={title} className="flex gap-3 items-start p-3 rounded-2xl bg-orange-500/[.06] border border-orange-500/15">
                <div className="w-10 h-10 shrink-0 rounded-xl grid place-items-center text-white" style={{ background: GRAD }}>
                  <Icon size={20} />
                </div>
                <div>
                  <strong className="block text-sm">{title}</strong>
                  <p className="mt-1 text-[13px] leading-snug text-gray-400">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <div className="flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory sm:justify-center" aria-label="Screenshots">
          {SHOTS.map(s => (
            <img key={s.src} src={s.src} alt={s.alt} loading="lazy" width={360} height={640}
              className="w-[170px] sm:w-[210px] aspect-[9/16] shrink-0 rounded-2xl snap-start border border-white/10" />
          ))}
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <Heading Icon={Download}>How to install</Heading>
            <Steps items={INSTALL} />
          </Card>
          <Card>
            <Heading Icon={Gamepad2}>How to play and earn</Heading>
            <Steps items={PLAY} />
          </Card>
        </div>

        <Card>
          <Heading Icon={Info}>Good to know</Heading>
          <ul className="grid gap-3">
            {NOTES.map(({ Icon, text }, i) => (
              <li key={i} className="flex gap-3 items-start text-sm leading-relaxed text-gray-400 [&_b]:text-gray-200">
                <Icon size={17} className="mt-0.5 shrink-0 text-orange-400" /> <span>{text}</span>
              </li>
            ))}
          </ul>
        </Card>

        <div className="text-center py-4">
          <DownloadButton big />
          <p className="mt-4 text-xs text-gray-500">
            Want more ways to earn? Try <a href="https://viewfi.radicalbrothers.in" className="text-purple-400 hover:text-purple-300 underline underline-offset-2">ViewFi</a>.
          </p>
        </div>
      </div>

      <footer className="border-t border-purple-500/10 py-8 px-4 text-center">
        <span className="font-mono text-xs text-gray-600 tracking-widest">RADICAL BROTHERS INC.</span>
      </footer>
    </main>
  )
}
