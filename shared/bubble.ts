import type { CurrentWork, Personal, Project } from './types'
import { projectSlug } from './slug'

/** One line of speech in the homepage bubble. */
export interface BubbleLine {
  /** Stable key for `v-for`. */
  id: string
  /** Project name, shown as a label above the line. Absent for the greeting. */
  title?: string
  /** Spoken line. Used by the greeting; optional lead-in on a project. */
  text?: string
  /**
   * The "what you are working on" points for this project, rendered as a dotted
   * list. Empty for the greeting.
   */
  bullets?: string[]
  /** Where the line points, if anywhere. Internal paths start with `/`. */
  href?: string
}

/** Distinguishes the owner's own speech from the viewer's reply. */
export type BubbleRole = 'owner' | 'viewer'

export interface BubbleMessage extends BubbleLine {
  role: BubbleRole
}

const FALLBACK_INTRO = 'Hi, here is what I have been building lately.'

/**
 * The points to show for a current-work record.
 *
 * `bullets` is the intended source. Older records wrote the same thing as a
 * dash-prefixed description instead, so that shape is split back out rather
 * than displaying the dashes verbatim.
 */
export function workBullets(item: Pick<CurrentWork, 'bullets' | 'description'>): string[] {
  const explicit = (item.bullets ?? []).map((bullet) => bullet.trim()).filter(Boolean)
  if (explicit.length) return explicit

  return item.description
    .split(/\r?\n/)
    .map((line) => line.replace(/^\s*[-*•]\s*/, '').trim())
    .filter(Boolean)
}

/**
 * Turns the active current-work records into the owner's side of the bubble.
 * One line per project, carrying the project name and its working-on points.
 */
export function bubbleMessages(
  items: readonly CurrentWork[],
  projects: readonly Project[] = [],
): BubbleMessage[] {
  return items
    .filter((item) => item.active)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .map((item) => {
      // A linked project wins, matching the current-work card's own precedence.
      const linked = item.projectId
        ? projects.find((project) => project.id === item.projectId)
        : undefined
      const href = linked ? `/projects/${projectSlug(linked)}` : item.link || undefined

      return {
        id: item.id,
        role: 'owner' as const,
        title: item.title,
        text: (item.bubbleLine ?? '').trim() || undefined,
        bullets: workBullets(item),
        href,
      }
    })
}

/** The opening greeting, always present so the bubble is never empty. */
export function bubbleIntro(personal: Pick<Personal, 'bubbleIntro'>): BubbleMessage {
  return {
    id: 'intro',
    role: 'owner',
    text: (personal.bubbleIntro ?? '').trim() || FALLBACK_INTRO,
  }
}

/**
 * The full script: greeting, then one line per active project. Kept separate
 * from the intro so the component can show the greeting even with no projects.
 */
export function bubbleScript(
  personal: Pick<Personal, 'bubbleIntro'>,
  items: readonly CurrentWork[],
  projects: readonly Project[] = [],
): BubbleMessage[] {
  return [bubbleIntro(personal), ...bubbleMessages(items, projects)]
}
