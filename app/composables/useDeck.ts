import { DECK_SECTIONS, nextIndex, previousIndex, resolveSectionIndex, sectionFromQuery } from '#shared/deck'

/**
 * Shared state for the single-page deck: which slide is showing, how to move,
 * and keeping the URL in sync so a slide can be linked and refreshed.
 *
 * State lives in Nuxt state rather than a module ref so it resets between
 * requests and between tests.
 */
export function useDeck() {
  const route = useRoute()
  const router = useRouter()

  const total = DECK_SECTIONS.length

  const index = useState<number>(
    'deck-index',
    () => resolveSectionIndex(DECK_SECTIONS, sectionFromQuery(route.query)),
  )

  const current = computed(() => DECK_SECTIONS[index.value] ?? DECK_SECTIONS[0]!)

  const atStart = computed(() => index.value <= 0)
  const atEnd = computed(() => index.value >= total - 1)

  // Reflect the slide in the URL without adding a history entry per step —
  // otherwise back/forward would walk every slide instead of leaving the site.
  function goTo(next: number, options: { replace?: boolean } = {}) {
    const target = Math.min(Math.max(next, 0), total - 1)
    if (target === index.value) return
    index.value = target

    const section = DECK_SECTIONS[target]?.id
    if (!section) return
    const query = { ...route.query, section }
    const url = { path: '/', query }
    if (options.replace === false) router.push(url)
    else router.replace(url)
  }

  function next() {
    goTo(nextIndex(index.value, total))
  }

  function previous() {
    goTo(previousIndex(index.value, total))
  }

  function isActive(id: string): boolean {
    return current.value.id === id
  }

  return { sections: DECK_SECTIONS, index, current, total, atStart, atEnd, goTo, next, previous, isActive }
}
