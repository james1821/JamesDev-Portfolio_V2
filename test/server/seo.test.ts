import { describe, expect, it } from 'vitest'
import { buildRobots, buildSitemap, projectRoutes, PUBLIC_ROUTES } from '../../shared/seo'

describe('buildSitemap', () => {
  const xml = buildSitemap('https://example.com/', PUBLIC_ROUTES, new Date('2026-01-02T00:00:00Z'))

  it('emits a valid urlset root', () => {
    expect(xml).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">')
    expect(xml.trim().endsWith('</urlset>')).toBe(true)
  })

  it('includes every public route with an absolute URL', () => {
    for (const route of PUBLIC_ROUTES) {
      expect(xml).toContain(`<loc>https://example.com${route.path}</loc>`)
    }
  })

  it('uses the supplied lastmod date', () => {
    expect(xml).toContain('<lastmod>2026-01-02</lastmod>')
  })

  it('never lists the admin dashboard', () => {
    expect(xml).not.toContain('/admin')
  })

  it('escapes XML-significant characters in the base URL', () => {
    const escaped = buildSitemap('https://example.com/?a=1&b=2', PUBLIC_ROUTES)
    expect(escaped).toContain('&amp;')
    expect(escaped).not.toContain('?a=1&b=2')
  })
})

describe('projectRoutes', () => {
  it('builds a detail route per slug', () => {
    expect(projectRoutes(['alpha', 'beta'])).toEqual([
      { path: '/projects/alpha', changefreq: 'monthly', priority: 0.6 },
      { path: '/projects/beta', changefreq: 'monthly', priority: 0.6 },
    ])
  })

  it('returns nothing for an empty project list', () => {
    expect(projectRoutes([])).toEqual([])
  })

  it('appears in the rendered sitemap alongside the static routes', () => {
    const xml = buildSitemap('https://example.com', [...PUBLIC_ROUTES, ...projectRoutes(['alpha'])])

    expect(xml).toContain('<loc>https://example.com/projects/alpha</loc>')
    expect(xml).toContain('<loc>https://example.com/</loc>')
    expect(xml).not.toContain('/admin')
  })

  it('no longer lists the old per-section routes, which redirect to the deck', () => {
    const xml = buildSitemap('https://example.com', PUBLIC_ROUTES)

    for (const gone of ['/experience', '/stack', '/certifications', '/projects<']) {
      expect(xml).not.toContain(`<loc>https://example.com${gone}`)
    }
  })
})

describe('buildRobots', () => {
  const robots = buildRobots('https://example.com/')

  it('allows the public site and disallows the dashboard', () => {
    expect(robots).toContain('Allow: /')
    expect(robots).toContain('Disallow: /admin')
  })

  it('points at the generated sitemap', () => {
    expect(robots).toContain('Sitemap: https://example.com/sitemap.xml')
  })
})
