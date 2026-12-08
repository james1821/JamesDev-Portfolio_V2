import { buildSitemap, PUBLIC_ROUTES, projectRoutes } from '#shared/seo'
import { projectSlug } from '#shared/slug'

export default defineEventHandler(async (event) => {
  const siteUrl = useRuntimeConfig(event).public.siteUrl as string

  setHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  setHeader(event, 'Cache-Control', 'public, max-age=3600, s-maxage=3600')

  // Pull the live project list so detail pages are discoverable. If the content
  // API fails the static routes still ship, which beats serving no sitemap.
  let slugs: string[] = []
  try {
    const content = await $fetch<{ projects?: Array<{ id: string; title: string; slug?: string }> }>(
      '/api/content',
      { baseURL: getRequestURL(event).origin },
    )
    slugs = (content.projects ?? []).map((project) => projectSlug(project))
  } catch {
    slugs = []
  }

  return buildSitemap(siteUrl, [...PUBLIC_ROUTES, ...projectRoutes(slugs)])
})
