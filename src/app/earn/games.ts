// Game list helpers, usable on the server and in the browser.

export type Game = { slug: string; title: string; category: string; w: number; h: number }

export const FEED = 'https://rss.gamemonetize.com/rssfeed.php?format=json&category=All&type=mobile&popularity=mostplayed&company=All&amount=60'

// The feed writes some titles in HTML form ("Tom &amp; Jerry").
export const cleanTitle = (t: string) =>
  t.replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')

// Turn a GameMonetize feed into our game list (same rules as the server).
export function parseFeed(list: unknown): Game[] {
  if (!Array.isArray(list)) return []
  const seen = new Set<string>()
  const out: Game[] = []
  for (const g of list as Record<string, unknown>[]) {
    const m = /^https:\/\/html5\.gamemonetize\.(?:co|games|com)\/([a-z0-9]{8,64})\/?$/i.exec(String(g?.url || '').trim())
    if (!m) continue
    const slug = m[1].toLowerCase()
    if (seen.has(slug)) continue
    seen.add(slug)
    out.push({
      slug,
      title: cleanTitle(String(g.title || 'Game')).trim().slice(0, 80),
      category: String(g.category || '').slice(0, 40),
      w: parseInt(String(g.width), 10) || 0,
      h: parseInt(String(g.height), 10) || 0,
    })
    if (out.length >= 80) break
  }
  return out
}
