export interface DeckSection {
  id: string
  label: string
}

/** The order of the deck. Adding a section here adds a slide and a nav item. */
export const DECK_SECTIONS: readonly DeckSection[] = [
  { id: 'home', label: 'Home' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'stack', label: 'Stack' },
  { id: 'certifications', label: 'Certifications' },
]

/** Keeps an index inside the deck, so callers never navigate off the ends. */
export function clampIndex(index: number, total: number): number {
  if (!Number.isFinite(index) || total <= 0) return 0
  return Math.min(Math.max(Math.trunc(index), 0), total - 1)
}

export function nextIndex(current: number, total: number): number {
  return clampIndex(current + 1, total)
}

export function previousIndex(current: number, total: number): number {
  return clampIndex(current - 1, total)
}

/**
 * Turns a URL `section` value into an index. Unknown or missing values fall
 * back to the first slide rather than throwing, because deep links are user input.
 */
export function resolveSectionIndex(
  sections: readonly DeckSection[],
  section: string | null | undefined,
): number {
  if (!section) return 0
  const index = sections.findIndex((entry) => entry.id === section)
  return index === -1 ? 0 : index
}

/** Reads the section id out of a query object of unknown shape. */
export function sectionFromQuery(query: Record<string, unknown>): string | null {
  const value = query.section
  if (Array.isArray(value)) return typeof value[0] === 'string' ? value[0] : null
  return typeof value === 'string' ? value : null
}
