'use client'
import { useEffect, useRef } from 'react'

// Live background for the Sky Swerve page: paper planes fly around, homing
// missiles (with smoke trails) chase them, planes swerve away, and when two
// missiles hit each other they explode with a "+100", like in the game.
// Golden stars drift by and planes collect them. On a computer the first
// plane follows the mouse.
//
// Drawn on one canvas behind the page. It pauses when the tab is hidden and
// shows a still sky to people who turned off animations in their system.

type V = { x: number; y: number }
type Plane = V & { a: number; speed: number; wander: number; trail: V[]; dead: number; hue: number }
type Missile = V & { a: number; speed: number; turn: number; life: number; target: number }
type Puff = V & { r: number; life: number; max: number; vx: number; vy: number; kind: 'smoke' | 'fire' | 'spark' | 'gold' }
type Ring = V & { r: number; life: number }
type Text = V & { life: number; text: string }
type Gold = V & { vx: number; vy: number; spin: number; phase: number }
type Star = V & { r: number; tw: number; depth: number }

const TAU = Math.PI * 2
const rand = (a: number, b: number) => a + Math.random() * (b - a)
const angleTo = (from: V, to: V) => Math.atan2(to.y - from.y, to.x - from.x)
const wrapAngle = (a: number) => { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a }
const dist = (a: V, b: V) => Math.hypot(a.x - b.x, a.y - b.y)

export default function SkyBackground() {
  const ref = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const finePointer = window.matchMedia('(pointer: fine)').matches
    let W = 0, H = 0, dpr = 1
    let small = false

    const stars: Star[] = []
    const planes: Plane[] = []
    const missiles: Missile[] = []
    const puffs: Puff[] = []
    const rings: Ring[] = []
    const texts: Text[] = []
    const golds: Gold[] = []
    const mouse = { x: 0, y: 0, at: 0 }
    let nextMissile = 1.2
    let nextGold = 2

    function resize() {
      dpr = Math.min(2, window.devicePixelRatio || 1)
      W = window.innerWidth
      H = window.innerHeight
      small = W < 640
      canvas!.width = Math.round(W * dpr)
      canvas!.height = Math.round(H * dpr)
      canvas!.style.width = W + 'px'
      canvas!.style.height = H + 'px'
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
      const want = small ? 55 : 110
      while (stars.length < want) stars.push({ x: rand(0, W), y: rand(0, H), r: rand(0.4, 1.5), tw: rand(0, TAU), depth: rand(0.2, 1) })
      stars.length = want
      for (const s of stars) { s.x = Math.min(s.x, W); s.y = Math.min(s.y, H) }
    }

    function spawnPlane(i: number): Plane {
      const side = Math.random() < 0.5
      return {
        x: side ? -30 : W + 30, y: rand(H * 0.15, H * 0.85),
        a: side ? rand(-0.4, 0.4) : Math.PI + rand(-0.4, 0.4),
        speed: rand(95, 120), wander: rand(-1, 1), trail: [], dead: 0, hue: i,
      }
    }

    function spawnMissile() {
      // Come in from a random edge, aimed roughly at a plane.
      const edge = Math.floor(Math.random() * 4)
      const p: V = edge === 0 ? { x: rand(0, W), y: -20 } : edge === 1 ? { x: W + 20, y: rand(0, H) }
        : edge === 2 ? { x: rand(0, W), y: H + 20 } : { x: -20, y: rand(0, H) }
      const target = Math.floor(Math.random() * planes.length)
      const t = planes[target] || { x: W / 2, y: H / 2 }
      missiles.push({ ...p, a: angleTo(p, t), speed: rand(135, 160), turn: rand(1.5, 2.1), life: rand(9, 13), target })
    }

    function boom(x: number, y: number, big: boolean) {
      const n = big ? 26 : 14
      for (let i = 0; i < n; i++) {
        const a = rand(0, TAU), s = rand(30, big ? 190 : 110)
        puffs.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: rand(2, big ? 6 : 4), life: 0, max: rand(0.4, 0.9), kind: i % 3 === 0 ? 'spark' : 'fire' })
      }
      for (let i = 0; i < (big ? 8 : 4); i++) puffs.push({ x: x + rand(-8, 8), y: y + rand(-8, 8), vx: rand(-15, 15), vy: rand(-25, 5), r: rand(6, 12), life: 0, max: rand(1, 1.6), kind: 'smoke' })
      rings.push({ x, y, r: 4, life: 0 })
    }

    resize()
    const planeCount = () => (small ? 2 : 3)
    for (let i = 0; i < planeCount(); i++) {
      const p = spawnPlane(i)
      p.x = rand(W * 0.15, W * 0.85); p.y = rand(H * 0.2, H * 0.8)
      planes.push(p)
    }

    // ---- drawing ------------------------------------------------------
    function drawPlane(p: Plane) {
      const c = ctx!
      c.save()
      c.globalAlpha = 0.5
      c.strokeStyle = 'rgba(255,255,255,0.35)'
      c.lineWidth = 1.2
      c.setLineDash([3, 6])
      c.beginPath()
      p.trail.forEach((t, i) => (i ? c.lineTo(t.x, t.y) : c.moveTo(t.x, t.y)))
      c.stroke()
      c.restore()

      c.save()
      c.translate(p.x, p.y)
      c.rotate(p.a)
      const s = small ? 0.95 : 1.3
      c.scale(s, s)
      c.shadowColor = 'rgba(196,181,253,0.8)'
      c.shadowBlur = 14
      c.fillStyle = '#f5f3ff'
      c.beginPath(); c.moveTo(16, 0); c.lineTo(-11, -10); c.lineTo(-6, 0); c.closePath(); c.fill()
      c.shadowBlur = 0
      c.fillStyle = '#c4b5fd'
      c.beginPath(); c.moveTo(16, 0); c.lineTo(-11, 10); c.lineTo(-6, 0); c.closePath(); c.fill()
      c.strokeStyle = 'rgba(109,40,217,0.5)'
      c.lineWidth = 0.8
      c.beginPath(); c.moveTo(16, 0); c.lineTo(-6, 0); c.stroke()
      c.restore()
    }

    function drawMissile(m: Missile, t: number) {
      const c = ctx!
      c.save()
      c.translate(m.x, m.y)
      c.rotate(m.a)
      const ms = small ? 1 : 1.25
      c.scale(ms, ms)
      const fade = Math.min(1, m.life / 0.6)
      c.globalAlpha = fade
      // flame
      const fl = rand(7, 13)
      const g = c.createLinearGradient(-9 - fl, 0, -9, 0)
      g.addColorStop(0, 'rgba(251,191,36,0)')
      g.addColorStop(1, 'rgba(251,146,60,0.95)')
      c.fillStyle = g
      c.beginPath(); c.moveTo(-9, -2.5); c.lineTo(-9 - fl, 0); c.lineTo(-9, 2.5); c.closePath(); c.fill()
      // body
      c.fillStyle = '#e5e7eb'
      c.fillRect(-9, -2.5, 15, 5)
      c.fillStyle = '#ef4444'
      c.beginPath(); c.moveTo(6, -2.5); c.lineTo(12, 0); c.lineTo(6, 2.5); c.closePath(); c.fill()
      c.fillStyle = '#9ca3af'
      c.beginPath(); c.moveTo(-9, -2.5); c.lineTo(-12, -6); c.lineTo(-5, -2.5); c.closePath(); c.fill()
      c.beginPath(); c.moveTo(-9, 2.5); c.lineTo(-12, 6); c.lineTo(-5, 2.5); c.closePath(); c.fill()
      // blinking light
      if (Math.sin(t * 14 + m.speed) > 0.3) { c.fillStyle = '#fca5a5'; c.beginPath(); c.arc(1, 0, 1.2, 0, TAU); c.fill() }
      c.restore()
    }

    function drawGold(s: Gold, t: number) {
      const c = ctx!
      c.save()
      c.translate(s.x, s.y)
      c.rotate(t * s.spin)
      const k = 1 + Math.sin(t * 3 + s.phase) * 0.12
      c.scale(k, k)
      c.shadowColor = 'rgba(251,191,36,0.9)'
      c.shadowBlur = 12
      c.fillStyle = '#fbbf24'
      c.beginPath()
      for (let i = 0; i < 10; i++) {
        const r = i % 2 ? 3.2 : 7.5
        const a = (i / 10) * TAU - Math.PI / 2
        i ? c.lineTo(Math.cos(a) * r, Math.sin(a) * r) : c.moveTo(Math.cos(a) * r, Math.sin(a) * r)
      }
      c.closePath(); c.fill()
      c.restore()
    }

    function drawStars(t: number) {
      const c = ctx!
      const sy = window.scrollY
      for (const s of stars) {
        const y = ((s.y - sy * 0.08 * s.depth) % H + H) % H
        const a = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(t * (0.8 + s.depth) + s.tw))
        c.fillStyle = `rgba(226,232,255,${(a * s.depth).toFixed(3)})`
        c.beginPath(); c.arc(s.x, y, s.r, 0, TAU); c.fill()
      }
    }

    // ---- simulation ---------------------------------------------------
    function step(dt: number, t: number) {
      // planes
      planes.forEach((p, i) => {
        if (p.dead > 0) { p.dead -= dt; if (p.dead <= 0) planes[i] = spawnPlane(p.hue); return }
        let want = p.a + p.wander * 0.9
        p.wander += rand(-1.6, 1.6) * dt
        p.wander = Math.max(-1, Math.min(1, p.wander))
        // follow the mouse (computer only), for the first plane
        if (i === 0 && finePointer && t - mouse.at < 4) want = angleTo(p, mouse)
        // keep on screen
        const m = 70
        if (p.x < m || p.x > W - m || p.y < m || p.y > H - m) want = angleTo(p, { x: W / 2 + rand(-80, 80), y: H / 2 + rand(-80, 80) })
        // swerve away from the closest missile
        let threat: Missile | null = null, td = 150
        for (const ms of missiles) { const d = dist(ms, p); if (d < td) { td = d; threat = ms } }
        if (threat) {
          const away = angleTo(threat, p)
          const side = wrapAngle(away - threat.a) > 0 ? 1 : -1
          want = threat.a + side * Math.PI * 0.55
        }
        const turn = (threat ? 4.2 : 2.2) * dt
        p.a += Math.max(-turn, Math.min(turn, wrapAngle(want - p.a)))
        const sp = p.speed * (threat ? 1.25 : 1)
        p.x += Math.cos(p.a) * sp * dt
        p.y += Math.sin(p.a) * sp * dt
        p.trail.push({ x: p.x, y: p.y })
        if (p.trail.length > 26) p.trail.shift()
        // collect golden stars
        for (let k = golds.length - 1; k >= 0; k--) {
          if (dist(golds[k], p) < 18) {
            const g = golds[k]
            for (let j = 0; j < 10; j++) { const a = rand(0, TAU); puffs.push({ x: g.x, y: g.y, vx: Math.cos(a) * rand(30, 90), vy: Math.sin(a) * rand(30, 90), r: rand(1.5, 3), life: 0, max: rand(0.4, 0.8), kind: 'gold' }) }
            texts.push({ x: g.x, y: g.y - 6, life: 0, text: '+10' })
            golds.splice(k, 1)
          }
        }
      })

      // missiles
      nextMissile -= dt
      const maxMissiles = small ? 3 : 5
      if (nextMissile <= 0 && missiles.length < maxMissiles) { spawnMissile(); nextMissile = rand(1.2, 2.6) }
      for (let i = missiles.length - 1; i >= 0; i--) {
        const m = missiles[i]
        m.life -= dt
        const tgt = planes[m.target]
        if (tgt && tgt.dead <= 0) {
          const d = wrapAngle(angleTo(m, tgt) - m.a)
          m.a += Math.max(-m.turn * dt, Math.min(m.turn * dt, d))
        }
        m.x += Math.cos(m.a) * m.speed * dt
        m.y += Math.sin(m.a) * m.speed * dt
        if (Math.random() < 0.7) puffs.push({ x: m.x - Math.cos(m.a) * 12, y: m.y - Math.sin(m.a) * 12, vx: rand(-6, 6), vy: rand(-6, 6), r: rand(2, 3.5), life: 0, max: rand(0.7, 1.2), kind: 'smoke' })
        if (m.life <= 0) { boom(m.x, m.y, false); missiles.splice(i, 1); continue }
        if (m.x < -200 || m.x > W + 200 || m.y < -200 || m.y > H + 200) { missiles.splice(i, 1); continue }
        // hit a plane
        if (tgt && tgt.dead <= 0 && dist(m, tgt) < 12) {
          boom(tgt.x, tgt.y, false)
          tgt.dead = 1.2
          missiles.splice(i, 1)
        }
      }
      // missiles crashing into each other: the best part
      for (let i = missiles.length - 1; i >= 0; i--) {
        for (let j = i - 1; j >= 0; j--) {
          const a = missiles[i], b = missiles[j]
          if (a && b && dist(a, b) < 14) {
            const x = (a.x + b.x) / 2, y = (a.y + b.y) / 2
            boom(x, y, true)
            texts.push({ x, y: y - 10, life: 0, text: '+100' })
            missiles.splice(i, 1); missiles.splice(j, 1)
            break
          }
        }
      }

      // golden stars
      nextGold -= dt
      if (nextGold <= 0 && golds.length < (small ? 3 : 5)) {
        const left = Math.random() < 0.5
        golds.push({ x: left ? -10 : W + 10, y: rand(H * 0.1, H * 0.9), vx: (left ? 1 : -1) * rand(14, 26), vy: rand(-6, 6), spin: rand(-1.2, 1.2), phase: rand(0, TAU) })
        nextGold = rand(2.5, 4.5)
      }
      for (let i = golds.length - 1; i >= 0; i--) {
        const g = golds[i]
        g.x += g.vx * dt; g.y += g.vy * dt
        if (g.x < -30 || g.x > W + 30) golds.splice(i, 1)
      }

      // particles
      for (let i = puffs.length - 1; i >= 0; i--) {
        const p = puffs[i]
        p.life += dt
        if (p.life >= p.max) { puffs.splice(i, 1); continue }
        p.x += p.vx * dt; p.y += p.vy * dt
        p.vx *= 1 - 2.2 * dt; p.vy *= 1 - 2.2 * dt
        if (p.kind === 'smoke') p.r += 9 * dt
      }
      for (let i = rings.length - 1; i >= 0; i--) { rings[i].life += dt; rings[i].r += 160 * dt; if (rings[i].life > 0.5) rings.splice(i, 1) }
      for (let i = texts.length - 1; i >= 0; i--) { texts[i].life += dt; texts[i].y -= 28 * dt; if (texts[i].life > 1.1) texts.splice(i, 1) }
    }

    function draw(t: number) {
      const c = ctx!
      c.clearRect(0, 0, W, H)
      drawStars(t)
      for (const p of puffs) {
        const k = 1 - p.life / p.max
        if (p.kind === 'smoke') c.fillStyle = `rgba(203,213,225,${(0.22 * k).toFixed(3)})`
        else if (p.kind === 'fire') c.fillStyle = `rgba(${251},${Math.round(120 + 80 * k)},${Math.round(40 * k)},${k.toFixed(3)})`
        else if (p.kind === 'gold') c.fillStyle = `rgba(253,224,71,${k.toFixed(3)})`
        else c.fillStyle = `rgba(255,255,255,${k.toFixed(3)})`
        c.beginPath(); c.arc(p.x, p.y, p.r, 0, TAU); c.fill()
      }
      for (const r of rings) {
        c.strokeStyle = `rgba(251,146,60,${(0.7 * (1 - r.life / 0.5)).toFixed(3)})`
        c.lineWidth = 2
        c.beginPath(); c.arc(r.x, r.y, r.r, 0, TAU); c.stroke()
      }
      for (const g of golds) drawGold(g, t)
      for (const m of missiles) drawMissile(m, t)
      for (const p of planes) if (p.dead <= 0) drawPlane(p)
      c.textAlign = 'center'
      c.font = '800 15px Inter, system-ui, sans-serif'
      for (const tx of texts) {
        const k = 1 - tx.life / 1.1
        c.fillStyle = tx.text === '+100' ? `rgba(251,146,60,${k.toFixed(3)})` : `rgba(253,224,71,${k.toFixed(3)})`
        c.fillText(tx.text, tx.x, tx.y)
      }
    }

    // ---- loop -----------------------------------------------------------
    let raf = 0
    let last = performance.now()
    let t = 0
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      t += dt
      step(dt, t)
      draw(t)
      raf = requestAnimationFrame(frame)
    }

    const onMove = (e: PointerEvent) => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.at = t }
    const onResize = () => {
      resize()
      while (planes.length < planeCount()) planes.push(spawnPlane(planes.length))
      planes.length = planeCount()
      for (const m of missiles) if (m.target >= planes.length) m.target = 0
      if (still) draw(0)
    }
    window.addEventListener('resize', onResize)

    if (still) {
      draw(0)
    } else {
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
