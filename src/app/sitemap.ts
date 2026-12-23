import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/site'

// Add new pages here so search engines find them.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/`, changeFrequency: 'weekly', priority: 1 },
    { url: `${SITE_URL}/earn`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${SITE_URL}/skyswerve`, changeFrequency: 'weekly', priority: 0.9 },
  ]
}
