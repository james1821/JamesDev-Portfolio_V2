export interface SeoRoute {
  path: string
  changefreq: 'daily' | 'weekly' | 'monthly' | 'yearly'
  priority: number
}

/**
 * Every publicly indexable route. The site is a single deck page, so the old
 * per-section paths are gone (they redirect to `/?section=…`) and only the root
 * plus the per-project pages are listed. The admin dashboard is intentionally
 * absent and is also disallowed in robots.txt and flagged noindex.
 */
export const PUBLIC_ROUTES: readonly SeoRoute[] = [
  { path: '/', changefreq: 'weekly', priority: 1 },
]

function trimTrailingSlash(url: string): string {
  return url.replace(/\/+$/, '')
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

export function buildSitemap(
  siteUrl: string,
  routes: readonly SeoRoute[] = PUBLIC_ROUTES,
  lastmod: Date = new Date(),
): string {
  const base = trimTrailingSlash(siteUrl)
  const lastmodValue = lastmod.toISOString().slice(0, 10)

  const entries = routes
    .map((route) => {
      const loc = escapeXml(`${base}${route.path}`)
      return [
        '  <url>',
        `    <loc>${loc}</loc>`,
        `    <lastmod>${lastmodValue}</lastmod>`,
        `    <changefreq>${route.changefreq}</changefreq>`,
        `    <priority>${route.priority.toFixed(1)}</priority>`,
        '  </url>',
      ].join('\n')
    })
    .join('\n')

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    entries,
    '</urlset>',
    '',
  ].join('\n')
}

export function buildRobots(siteUrl: string): string {
  const base = trimTrailingSlash(siteUrl)
  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /admin',
    '',
    `Sitemap: ${base}/sitemap.xml`,
    '',
  ].join('\n')
}

/**
 * Project detail pages are generated from content, so they can't live in the
 * static PUBLIC_ROUTES list. Callers pass the slugs in and get routes back in
 * the same shape, keeping the sitemap builder unaware of the content model.
 */
export function projectRoutes(slugs: readonly string[]): SeoRoute[] {
  return slugs.map((slug) => ({
    path: `/projects/${slug}`,
    changefreq: 'monthly' as const,
    priority: 0.6,
  }))
}
