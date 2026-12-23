import { ImageResponse } from 'next/og'

// Share picture for /earn. Made once at build time.
export const alt = 'Play & Earn — Play games. Get paid.'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        background: 'radial-gradient(ellipse 80% 70% at 50% 30%, #2a1866 0%, #0D0D1A 70%)', color: 'white' }}>
        <div style={{ display: 'flex', padding: '10px 26px', borderRadius: 999, border: '2px solid rgba(167,139,250,.5)', fontSize: 28, color: '#C4B5FD' }}>
          Powered by ViewFi
        </div>
        <div style={{ marginTop: 34, fontSize: 104, fontWeight: 800, lineHeight: 1.05 }}>Play games.</div>
        <div style={{ fontSize: 104, fontWeight: 800, lineHeight: 1.05, color: '#34D399' }}>Get paid.</div>
        <div style={{ marginTop: 34, fontSize: 32, color: '#C8C8D8' }}>Free HTML5 games · every minute earns sikka</div>
        <div style={{ marginTop: 14, fontSize: 26, color: '#8B8BA8' }}>radicalbrothers.in/earn</div>
      </div>
    ),
    size,
  )
}
