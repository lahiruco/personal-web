import { MetadataRoute } from 'next'
import { getAllArticles } from '@/lib/mdx'
import { POLICIES_UPDATED, policyLinks } from '@/data/business'
import { NAV_MODULES } from '@/torquelab/lib/navigation'
import { LESSONS, lessonHref } from '@/torquelab/data/learning/lessons'
import { SENSOR_PAGES } from '@/torquelab/data/sensors'
import { CLUTCH_LESSON_HREF } from '@/torquelab/clutch/route'
import { localHref } from '@/i18n/config'
import { hasSinhala } from '@/i18n/routes'

/** TorqueLab pages that only show the visitor's own browser data stay out of the index. */
const TL_PRIVATE = new Set(['projects', 'settings'])
 
const baseUrl = 'https://www.lahirukumarasinghe.com'

/** A TorqueLab page with a finished Sinhala version is listed in both languages, each naming the other. */
function withSinhala(entry: MetadataRoute.Sitemap[number]): MetadataRoute.Sitemap {
  const path = entry.url.slice(baseUrl.length)
  if (!hasSinhala(path)) return [entry]
  const si = baseUrl + localHref(path, 'si')
  const alternates = { languages: { en: entry.url, si } }
  return [{ ...entry, alternates }, { ...entry, url: si, alternates }]
}

export default function sitemap(): MetadataRoute.Sitemap {
  return allPages().flatMap(withSinhala)
}

function allPages(): MetadataRoute.Sitemap {

  const articleUrls: MetadataRoute.Sitemap = getAllArticles().map((article) => ({
    url: `${baseUrl}/blog/${article.slug}`,
    lastModified: new Date(article.date),
    changeFrequency: 'monthly',
    priority: 0.7,
  }))

  const torquelabUrls: MetadataRoute.Sitemap = [
    ...NAV_MODULES.filter((m) => !TL_PRIVATE.has(m.id)).map((m) => ({
      url: `${baseUrl}${m.href}`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: m.id === 'dashboard' ? 0.9 : 0.7,
    })),
    {
      url: `${baseUrl}${CLUTCH_LESSON_HREF}`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    },
    ...SENSOR_PAGES.map((s) => ({
      url: `${baseUrl}/torquelab/sensors/${s.slug}`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
    ...LESSONS.map((l) => ({
      url: `${baseUrl}${lessonHref(l.id)}`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
  ]

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'yearly',
      priority: 1,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/blog`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: new Date(),
      changeFrequency: 'yearly',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/now`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/products`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/services`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    ...policyLinks.map((l) => ({
      url: `${baseUrl}${l.href}`,
      lastModified: new Date(POLICIES_UPDATED.iso),
      changeFrequency: 'yearly' as const,
      priority: 0.3,
    })),
    {
      url: `${baseUrl}/projects`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/obdcam`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/resources`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    ...articleUrls,
    ...torquelabUrls,
  ]
}