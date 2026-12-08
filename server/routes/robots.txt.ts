import { buildRobots } from '#shared/seo'

export default defineEventHandler((event) => {
  const siteUrl = useRuntimeConfig(event).public.siteUrl as string

  setHeader(event, 'Content-Type', 'text/plain; charset=utf-8')
  setHeader(event, 'Cache-Control', 'public, max-age=3600, s-maxage=3600')

  return buildRobots(siteUrl)
})
