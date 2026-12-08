import type { PortfolioContent } from '#shared/types'

export const DEFAULT_OG_IMAGE = '/og-default.png'

type MaybeGetter<T> = T | (() => T)

export interface PageSeoOptions {
  /** Page title without the site name, which the app-level titleTemplate appends. */
  title: MaybeGetter<string>
  description: MaybeGetter<string>
  /** Route path used to build the canonical URL, e.g. "/projects". */
  path: string
  /** Absolute or site-relative image. Falls back to the profile photo, then the default. */
  image?: MaybeGetter<string | null | undefined>
  type?: 'website' | 'profile' | 'article'
}

function resolve<T>(value: MaybeGetter<T>): T {
  return typeof value === 'function' ? (value as () => T)() : value
}

function cleanText(value: string): string {
  return value.replace(/\s+/g, ' ').trim()
}

function absoluteUrl(siteUrl: string, value: string): string {
  if (/^https?:\/\//i.test(value)) return value
  return `${siteUrl}${value.startsWith('/') ? value : `/${value}`}`
}

/**
 * Applies per-page SEO: canonical, Open Graph and Twitter card. Content is a
 * Firestore-backed ref so the tags stay in sync with whatever the portfolio API
 * returns, including fallback seed data.
 */
export function usePageSeo(content: Ref<PortfolioContent | null | undefined>, options: PageSeoOptions) {
  const siteUrl = String(useRuntimeConfig().public.siteUrl ?? '').replace(/\/+$/, '')

  const siteName = computed(() => cleanText(content.value?.personal.name ?? ''))
  const title = computed(() => cleanText(resolve(options.title)))
  const description = computed(() => cleanText(resolve(options.description)))

  const fullTitle = computed(() => {
    const pageTitle = title.value
    if (pageTitle && siteName.value) return `${pageTitle} · ${siteName.value}`
    return pageTitle || siteName.value || 'Portfolio'
  })

  const image = computed(() => {
    const raw = resolve(options.image) || content.value?.personal.photo || DEFAULT_OG_IMAGE
    return absoluteUrl(siteUrl, raw)
  })

  const canonical = computed(() => `${siteUrl}${options.path}`)

  useSeoMeta({
    title,
    description,
    ogTitle: fullTitle,
    ogDescription: description,
    ogImage: image,
    ogUrl: canonical,
    ogType: options.type ?? 'website',
    ogSiteName: siteName,
    ogLocale: 'en_US',
    twitterCard: 'summary_large_image',
    twitterTitle: fullTitle,
    twitterDescription: description,
    twitterImage: image,
  })

  useHead({
    link: [{ rel: 'canonical', href: canonical }],
  })
}
