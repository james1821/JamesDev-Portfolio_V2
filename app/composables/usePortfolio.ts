import type { PortfolioContent } from '#shared/types'

/**
 * Single shared fetch of the portfolio record. Nuxt dedupes by key, so every
 * page and component reuses one payload instead of refetching.
 */
export function usePortfolio() {
  return useFetch<PortfolioContent>('/api/content', {
    key: 'portfolio-content',
    // Nuxt's useFetch overload resolves DefaultT to `undefined` when the
    // factory data type is untyped; the cast keeps the null default at runtime.
    default: (() => null) as unknown as () => undefined,
    getCachedData: (key, nuxtApp) => nuxtApp.payload.data[key] ?? nuxtApp.static.data[key],
  })
}

export function useFeaturedProjects(content: Ref<PortfolioContent | null | undefined>) {
  return computed(() => content.value?.projects.filter((p) => p.featured) ?? [])
}

export function useActiveWork(content: Ref<PortfolioContent | null | undefined>) {
  return computed(() => (content.value?.currentWork ?? []).filter((w) => w.active).slice(0, 2))
}
