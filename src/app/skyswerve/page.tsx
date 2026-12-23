import type { Metadata } from 'next'
import {
  ArrowLeft, BadgeCheck, Clock, Coins, Crosshair, Download, Flame, Gamepad2, Info, Pointer,
  RefreshCw, ShieldCheck, Sparkles, Star, Trophy, Tv, Wallet, Zap,
} from 'lucide-react'
import AndroidNote from './AndroidNote'
import SkyBackground from './SkyBackground'
import { DownloadButton, FloatingIcon, HeroBanner, LetterTitle, LoopPlane, MotionRoot, Orbs, Reveal, ShotFan, Stagger, StaggerItem, Steps } from './motion'

// Sky Swerve: our Android game. Same content as the ViewFi /skyswerve page.
// The APK itself is served by the ViewFi site, so a new version only has to be
// uploaded there.
const APK_URL = 'https://viewfi.radicalbrothers.in/downloads/SkySwerve.apk'
const APP = { version: '1.0', size: '16 MB', android: 'Android 8.0 or newer' }

export const metadata: Metadata = {
  title: 'Sky Swerve — Missile Dodge for Android | Radical Brothers Inc.',
  description: 'Fly a paper plane, outturn homing missiles and make them crash into each other. Free Android game by Radical Brothers. Watch a short video after a round to collect coins.',
  keywords: ['sky swerve', 'missile dodge', 'paper plane game', 'android game', 'free android game', 'apk download', 'radical brothers'],
  alternates: { canonical: '/skyswerve' },
  openGraph: {
    title: 'Sky Swerve — Missile Dodge',
    description: 'Fly a paper plane, outturn homing missiles and make them crash. Free Android game.',
    url: '/skyswerve',
    images: [{ url: '/skyswerve/banner.jpg', alt: 'Sky Swerve — Missile Dodge' }],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Sky Swerve — Missile Dodge',
    description: 'Fly a paper plane, outturn homing missiles and make them crash. Free Android game.',
    images: ['/skyswerve/banner.jpg'],
  },
  icons: { icon: '/skyswerve/icon.png', apple: '/skyswerve/icon.png' },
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

// Solid enough to read over the moving sky; the blur is kept for bigger
// screens only, so phones stay smooth.
function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <section className={`rounded-3xl p-5 sm:p-7 border border-white/10 bg-[#12121f]/80 sm:bg-[#12121f]/60 sm:backdrop-blur-md ${className}`}>{children}</section>
}

function Heading({ Icon, children }: { Icon: typeof Info; children: React.ReactNode }) {
  return (
    <h2 className="flex items-center gap-2 text-lg font-bold mb-4">
      <span className="w-8 h-8 rounded-lg grid place-items-center bg-orange-500/15"><Icon size={18} className="text-orange-400" /></span> {children}
    </h2>
  )
}

const CHIPS = [
  { Icon: BadgeCheck, text: 'Free to play' },
  { Icon: Gamepad2, text: 'No account needed to play' },
  { Icon: Coins, text: 'Collect coins after a round' },
]

export default function SkySwervePage() {
  return (
    <MotionRoot>
      <main className="relative min-h-screen text-white overflow-x-hidden" style={{ background: 'radial-gradient(ellipse 120% 60% at 50% 0%, #2a1433 0%, #0D0D1A 60%)' }}>
        <Orbs />
        <SkyBackground />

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
            <a href={APK_URL} download="SkySwerve.apk" className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full text-white hover:brightness-110 transition" style={{ background: GRAD }}>
              <Download size={14} /> Get
            </a>
          </div>
        </header>

        <div className="relative z-10 max-w-5xl mx-auto px-4 py-8 sm:py-12 grid gap-6">
          <HeroBanner />

          <Reveal delay={0.25} className="-mt-12 sm:-mt-10 relative z-10 mx-0 sm:mx-6">
            <Card className="!bg-[#12121f]/90">
              <div className="flex flex-col sm:flex-row gap-5 items-center sm:items-start text-center sm:text-left">
                <FloatingIcon />
                <div className="flex-1 min-w-0">
                  <LetterTitle text="Sky Swerve" className="text-3xl sm:text-4xl font-extrabold" />
                  <p className="mt-1 text-sm font-semibold text-orange-400">Missile Dodge · an Android game by Radical Brothers</p>
                  <p className="mt-3 text-sm sm:text-base leading-relaxed text-gray-400">
                    Fly a paper plane, outturn homing missiles and make them crash into each other. Watch a short video after a round to collect coins.
                  </p>
                  <Stagger className="mt-4 flex flex-wrap justify-center sm:justify-start gap-2">
                    {CHIPS.map(({ Icon, text }) => (
                      <StaggerItem key={text}>
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-white/[.05] border border-white/10 text-gray-300">
                          <Icon size={13} className="text-orange-400" /> {text}
                        </span>
                      </StaggerItem>
                    ))}
                  </Stagger>
                  <div className="mt-5 flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-2">
                    <DownloadButton href={APK_URL} big />
                    <span className="text-xs text-gray-500">Version {APP.version} · {APP.size} · {APP.android}</span>
                  </div>
                  <AndroidNote />
                </div>
              </div>
            </Card>
          </Reveal>

          <Reveal>
            <Card>
              <Heading Icon={Sparkles}>What&apos;s inside</Heading>
              <Stagger className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {FEATURES.map(({ Icon, title, text }) => (
                  <StaggerItem key={title} className="h-full">
                    <div className="group h-full flex gap-3 items-start p-3 rounded-2xl bg-orange-500/[.06] border border-orange-500/15 hover:border-orange-400/40 hover:bg-orange-500/[.1] transition-colors">
                      <div className="w-10 h-10 shrink-0 rounded-xl grid place-items-center text-white transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110" style={{ background: GRAD }}>
                        <Icon size={20} />
                      </div>
                      <div>
                        <strong className="block text-sm">{title}</strong>
                        <p className="mt-1 text-[13px] leading-snug text-gray-400">{text}</p>
                      </div>
                    </div>
                  </StaggerItem>
                ))}
              </Stagger>
            </Card>
          </Reveal>

          <ShotFan shots={SHOTS} />

          <div className="grid gap-6 md:grid-cols-2">
            <Reveal x={-30} y={0}>
              <Card className="h-full">
                <Heading Icon={Download}>How to install</Heading>
                <Steps items={INSTALL} />
              </Card>
            </Reveal>
            <Reveal x={30} y={0} delay={0.1}>
              <Card className="h-full">
                <Heading Icon={Gamepad2}>How to play and earn</Heading>
                <Steps items={PLAY} />
              </Card>
            </Reveal>
          </div>

          <Reveal>
            <Card>
              <Heading Icon={Info}>Good to know</Heading>
              <Stagger className="grid gap-3">
                {NOTES.map(({ Icon, text }, i) => (
                  <StaggerItem key={i}>
                    <div className="flex gap-3 items-start text-sm leading-relaxed text-gray-400 [&_b]:text-gray-200">
                      <Icon size={17} className="mt-0.5 shrink-0 text-orange-400" /> <span>{text}</span>
                    </div>
                  </StaggerItem>
                ))}
              </Stagger>
            </Card>
          </Reveal>

          <Reveal>
            <section className="relative overflow-hidden rounded-3xl border border-orange-500/25 p-8 sm:p-10 text-center"
              style={{ background: 'radial-gradient(ellipse 80% 90% at 50% 0%, rgba(249,115,22,.22), transparent 70%), radial-gradient(ellipse 70% 80% at 50% 100%, rgba(219,39,119,.2), transparent 70%), rgba(18,18,31,.85)' }}>
              <LoopPlane className="w-12 h-12 mx-auto mb-3" />
              <h2 className="text-2xl sm:text-3xl font-extrabold">Ready to swerve?</h2>
              <p className="mt-2 text-sm text-gray-400">Free download. Short rounds. One more try, every time.</p>
              <div className="mt-6"><DownloadButton href={APK_URL} big /></div>
              <p className="mt-5 text-xs text-gray-500">
                Want more ways to earn? Try <a href="https://viewfi.radicalbrothers.in" className="text-purple-400 hover:text-purple-300 underline underline-offset-2">ViewFi</a>.
              </p>
            </section>
          </Reveal>
        </div>

        <footer className="relative z-10 border-t border-purple-500/10 py-8 px-4 text-center">
          <span className="font-mono text-xs text-gray-600 tracking-widest">RADICAL BROTHERS INC.</span>
        </footer>
      </main>
    </MotionRoot>
  )
}
