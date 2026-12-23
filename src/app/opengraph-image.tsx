import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ImageResponse } from 'next/og'

// Share picture for the home page (WhatsApp, Telegram, X, Facebook...).
// Made once at build time.
export const alt = 'Radical Brothers Inc. — 10 Years. One Ecosystem.'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default async function Image() {
  const svg = await readFile(join(process.cwd(), 'public', 'logo-light.svg'))
  const logo = `data:image/svg+xml;base64,${svg.toString('base64')}`
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        background: 'radial-gradient(ellipse 80% 70% at 50% 35%, #2a1866 0%, #0D0D1A 70%)', color: 'white' }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logo} width={150} height={133} alt="" />
        <div style={{ marginTop: 26, fontSize: 30, letterSpacing: 10, color: '#A78BFA' }}>RADICAL BROTHERS INC.</div>
        <div style={{ marginTop: 18, fontSize: 84, fontWeight: 800, lineHeight: 1.05 }}>10 Years.</div>
        <div style={{ fontSize: 84, fontWeight: 800, lineHeight: 1.05, color: '#A78BFA' }}>One Ecosystem.</div>
        <div style={{ marginTop: 28, fontSize: 30, color: '#C8C8D8' }}>Trade · Build · Compound</div>
      </div>
    ),
    size,
  )
}
