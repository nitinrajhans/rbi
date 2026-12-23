'use client'
import { useEffect, useRef } from 'react'

// Live background for the Play & Earn page: glowing "collector" orbs zip
// around and grab spinning coins, each catch pops with "+5". Neon game
// shapes drift behind, stars twinkle. On a computer the first orb follows
// the mouse. `celebrate` makes it rain coins (reward screen).
//
// One canvas behind the page. Pauses when the tab is hidden and shows a still
// picture to people who turned off animations.

type V = { x: number; y: number }
type Orb = V & { a: number; speed: number; trail: V[]; color: string; glow: string; wander: number }
type Coin = V & { vx: number; vy: number; spin: number; phase: number; life: number; falling: boolean }
type Spark = V & { vx: number; vy: number; r: number; life: number; max: number; color: string }
type Pop = V & { life: number; text: string }
type Shape = V & { kind: number; size: number; rot: number; vr: number; vx: number; vy: number; color: string; depth: number }
type Star = V & { r: number; tw: number; depth: number }

const TAU = Math.PI * 2
const rand = (a: number, b: number) => a + Math.random() * (b - a)
const angleTo = (f: V, t: V) => Math.atan2(t.y - f.y, t.x - f.x)
const wrap = (a: number) => { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a }
const dist = (a: V, b: V) => Math.hypot(a.x - b.x, a.y - b.y)

const SHAPE_COLORS = ['167,139,250', '52,211,153', '244,114,182', '96,165,250']

export default function GameBackground({ celebrate = false }: { celebrate?: boolean }) {
  const ref = useRef<HTMLCanvasElement | null>(null)
  const celebrateRef = useRef(celebrate)
  celebrateRef.current = celebrate

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const fine = window.matchMedia('(pointer: fine)').matches
    let W = 0, H = 0, small = false

    const stars: Star[] = []
    const shapes: Shape[] = []
    const orbs: Orb[] = []
    const coins: Coin[] = []
    const sparks: Spark[] = []
    const pops: Pop[] = []
    const mouse = { x: 0, y: 0, at: -10 }
    let nextCoin = 0.5
    let t = 0

    const newShape = (anywhere: boolean): Shape => ({
      x: rand(0, W), y: anywhere ? rand(0, H) : H + 40,
      kind: Math.floor(rand(0, 5)), size: rand(10, 22), rot: rand(0, TAU), vr: rand(-0.5, 0.5),
      vx: rand(-8, 8), vy: rand(-22, -8), color: SHAPE_COLORS[Math.floor(rand(0, SHAPE_COLORS.length))], depth: rand(0.4, 1),
    })

    function resize() {
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      W = window.innerWidth; H = window.innerHeight; small = W < 640
      canvas!.width = Math.round(W * dpr); canvas!.height = Math.round(H * dpr)
      canvas!.style.width = W + 'px'; canvas!.style.height = H + 'px'
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
      const ns = small ? 50 : 100
      while (stars.length < ns) stars.push({ x: rand(0, W), y: rand(0, H), r: rand(0.4, 1.4), tw: rand(0, TAU), depth: rand(0.2, 1) })
      stars.length = ns
      const nsh = small ? 7 : 14
      while (shapes.length < nsh) shapes.push(newShape(true))
      shapes.length = nsh
      const no = small ? 2 : 3
      const looks = [
        { color: '#34d399', glow: 'rgba(52,211,153,0.9)' },
        { color: '#a78bfa', glow: 'rgba(167,139,250,0.9)' },
        { color: '#f472b6', glow: 'rgba(244,114,182,0.9)' },
      ]
      while (orbs.length < no) {
        const l = looks[orbs.length % looks.length]
        orbs.push({ x: rand(W * 0.2, W * 0.8), y: rand(H * 0.2, H * 0.8), a: rand(0, TAU), speed: rand(90, 120), trail: [], wander: 0, ...l })
      }
      orbs.length = no
    }

    function addCoin(falling = false) {
      if (falling) coins.push({ x: rand(0, W), y: -20, vx: rand(-20, 20), vy: rand(120, 220), spin: rand(4, 8), phase: rand(0, TAU), life: 0, falling: true })
      else coins.push({ x: rand(W * 0.05, W * 0.95), y: rand(H * 0.1, H * 0.9), vx: rand(-12, 12), vy: rand(-12, 12), spin: rand(2.5, 4.5), phase: rand(0, TAU), life: 0, falling: false })
    }

    function burst(x: number, y: number, color: string, n: number) {
      for (let i = 0; i < n; i++) {
        const a = rand(0, TAU), s = rand(40, 150)
        sparks.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: rand(1.2, 3), life: 0, max: rand(0.35, 0.8), color })
      }
    }

    // ---- drawing ----
    function drawShape(s: Shape) {
      const c = ctx!
      c.save()
      c.translate(s.x, s.y - window.scrollY * 0.06 * s.depth)
      c.rotate(s.rot)
      c.strokeStyle = `rgba(${s.color},${(0.28 * s.depth).toFixed(3)})`
      c.lineWidth = 2
      c.shadowColor = `rgba(${s.color},0.6)`
      c.shadowBlur = 8
      const z = s.size
      c.beginPath()
      if (s.kind === 0) c.arc(0, 0, z * 0.6, 0, TAU)
      else if (s.kind === 1) c.rect(-z * 0.5, -z * 0.5, z, z)
      else if (s.kind === 2) { c.moveTo(0, -z * 0.6); c.lineTo(z * 0.55, z * 0.45); c.lineTo(-z * 0.55, z * 0.45); c.closePath() }
      else if (s.kind === 3) { c.moveTo(-z * 0.5, 0); c.lineTo(z * 0.5, 0); c.moveTo(0, -z * 0.5); c.lineTo(0, z * 0.5) }
      else {
        // little game pad
        c.roundRect?.(-z * 0.8, -z * 0.4, z * 1.6, z * 0.8, z * 0.4)
        c.moveTo(-z * 0.45, 0); c.lineTo(-z * 0.15, 0); c.moveTo(-z * 0.3, -z * 0.15); c.lineTo(-z * 0.3, z * 0.15)
        c.moveTo(z * 0.35, -z * 0.05); c.arc(z * 0.3, -z * 0.05, z * 0.05, 0, TAU)
      }
      c.stroke()
      c.restore()
    }

    function drawCoin(k: Coin) {
      const c = ctx!
      const w = Math.abs(Math.cos(t * k.spin + k.phase))
      const r = small ? 7 : 8.5
      const appear = Math.min(1, k.life / 0.4)
      c.save()
      c.globalAlpha = appear
      c.translate(k.x, k.y)
      c.shadowColor = 'rgba(251,191,36,0.85)'
      c.shadowBlur = 14
      c.fillStyle = '#f59e0b'
      c.beginPath(); c.ellipse(0, 0, Math.max(1.2, r * w), r, 0, 0, TAU); c.fill()
      c.shadowBlur = 0
      c.fillStyle = '#fcd34d'
      c.beginPath(); c.ellipse(0, 0, Math.max(0.6, r * 0.68 * w), r * 0.68, 0, 0, TAU); c.fill()
      if (w > 0.45) {
        c.fillStyle = '#b45309'
        c.font = `800 ${small ? 8 : 9}px Inter, system-ui, sans-serif`
        c.textAlign = 'center'; c.textBaseline = 'middle'
        c.save(); c.scale(w, 1); c.fillText('S', 0, 0.5); c.restore()
      }
      c.restore()
    }

    function drawOrb(o: Orb) {
      const c = ctx!
      c.save()
      for (let i = 0; i < o.trail.length; i++) {
        const p = o.trail[i], k = i / o.trail.length
        c.fillStyle = o.glow.replace('0.9', (0.35 * k).toFixed(3))
        c.beginPath(); c.arc(p.x, p.y, 1 + 4 * k, 0, TAU); c.fill()
      }
      c.shadowColor = o.glow
      c.shadowBlur = 22
      c.fillStyle = o.color
      const r = small ? 6 : 7.5
      c.beginPath(); c.arc(o.x, o.y, r, 0, TAU); c.fill()
      c.shadowBlur = 0
      c.fillStyle = 'rgba(255,255,255,0.85)'
      c.beginPath(); c.arc(o.x - r * 0.3, o.y - r * 0.3, r * 0.35, 0, TAU); c.fill()
      c.restore()
    }

    function draw() {
      const c = ctx!
      c.clearRect(0, 0, W, H)
      const sy = window.scrollY
      for (const s of stars) {
        const y = ((s.y - sy * 0.08 * s.depth) % H + H) % H
        const a = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(t * (0.8 + s.depth) + s.tw))
        c.fillStyle = `rgba(221,214,254,${(a * s.depth).toFixed(3)})`
        c.beginPath(); c.arc(s.x, y, s.r, 0, TAU); c.fill()
      }
      for (const s of shapes) drawShape(s)
      for (const k of coins) drawCoin(k)
      for (const p of sparks) {
        const k = 1 - p.life / p.max
        c.fillStyle = `rgba(${p.color},${k.toFixed(3)})`
        c.beginPath(); c.arc(p.x, p.y, p.r, 0, TAU); c.fill()
      }
      for (const o of orbs) drawOrb(o)
      c.textAlign = 'center'; c.textBaseline = 'alphabetic'
      c.font = '800 14px Inter, system-ui, sans-serif'
      for (const p of pops) {
        const k = 1 - p.life / 1
        c.fillStyle = `rgba(52,211,153,${k.toFixed(3)})`
        c.fillText(p.text, p.x, p.y)
      }
    }

    // ---- simulation ----
    function step(dt: number) {
      for (const s of shapes) {
        s.x += s.vx * dt; s.y += s.vy * dt; s.rot += s.vr * dt
        if (s.y < -40 || s.x < -40 || s.x > W + 40) Object.assign(s, newShape(false))
      }

      // coins
      nextCoin -= dt
      const maxCoins = small ? 5 : 9
      if (nextCoin <= 0 && coins.filter(k => !k.falling).length < maxCoins) { addCoin(); nextCoin = rand(0.6, 1.4) }
      if (celebrateRef.current && Math.random() < dt * (small ? 10 : 18)) addCoin(true)
      for (let i = coins.length - 1; i >= 0; i--) {
        const k = coins[i]
        k.life += dt
        k.x += k.vx * dt; k.y += k.vy * dt
        if (!k.falling) { k.vx += rand(-10, 10) * dt; k.vy += rand(-10, 10) * dt }
        if (k.y > H + 30 || k.x < -30 || k.x > W + 30 || (!k.falling && k.life > 16)) coins.splice(i, 1)
      }

      // orbs chase the nearest coin
      orbs.forEach((o, idx) => {
        let want: number
        let target: Coin | null = null, best = Infinity
        for (const k of coins) { if (k.falling) continue; const d = dist(o, k); if (d < best) { best = d; target = k } }
        if (idx === 0 && fine && t - mouse.at < 4) want = angleTo(o, mouse)
        else if (target) want = angleTo(o, target)
        else { o.wander += rand(-2, 2) * dt; want = o.a + o.wander }
        const m = 50
        if (o.x < m || o.x > W - m || o.y < m || o.y > H - m) want = angleTo(o, { x: W / 2, y: H / 2 })
        const turn = 3.2 * dt
        o.a += Math.max(-turn, Math.min(turn, wrap(want - o.a)))
        o.x += Math.cos(o.a) * o.speed * dt
        o.y += Math.sin(o.a) * o.speed * dt
        o.trail.push({ x: o.x, y: o.y })
        if (o.trail.length > 18) o.trail.shift()
        for (let i = coins.length - 1; i >= 0; i--) {
          const k = coins[i]
          if (dist(o, k) < 15) {
            burst(k.x, k.y, '253,224,71', 12)
            pops.push({ x: k.x, y: k.y - 10, life: 0, text: '+5' })
            coins.splice(i, 1)
          }
        }
      })

      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i]
        p.life += dt
        if (p.life >= p.max) { sparks.splice(i, 1); continue }
        p.x += p.vx * dt; p.y += p.vy * dt
        p.vx *= 1 - 2.5 * dt; p.vy *= 1 - 2.5 * dt
      }
      for (let i = pops.length - 1; i >= 0; i--) { pops[i].life += dt; pops[i].y -= 26 * dt; if (pops[i].life > 1) pops.splice(i, 1) }
    }

    resize()
    for (let i = 0; i < (small ? 3 : 5); i++) addCoin()

    let raf = 0, last = performance.now()
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now; t += dt
      step(dt); draw()
      raf = requestAnimationFrame(frame)
    }
    const onMove = (e: PointerEvent) => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.at = t }
    const onResize = () => { resize(); if (still) draw() }
    window.addEventListener('resize', onResize)
    if (still) draw()
    else {
      window.addEventListener('pointermove', onMove, { passive: true })
      raf = requestAnimationFrame(frame)
    }
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('pointermove', onMove)
    }
  }, [])

  return <canvas ref={ref} aria-hidden="true" className="fixed inset-0 z-0 pointer-events-none" />
}
