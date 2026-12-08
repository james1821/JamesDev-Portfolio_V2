import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { seedContent } from '../../server/utils/seedContent'
import type { PortfolioContent } from '../../shared/types'

const useFirestore = vi.fn()
let contentHandler: () => Promise<PortfolioContent>

/**
 * Minimal stand-in for a Firestore instance. `collections` maps a collection
 * name to the documents it should return; `docData` drives config/site.
 */
function createDb(options: {
  collections?: Record<string, Array<Record<string, unknown>>>
  personal?: { exists: boolean; data?: Record<string, unknown> }
  failingCollection?: string
}) {
  const collections = options.collections ?? {}
  const personal = options.personal ?? { exists: false }

  return {
    doc: () => ({
      get: async () => ({
        exists: personal.exists,
        data: () => personal.data ?? {},
      }),
    }),
    collection: (name: string) => ({
      get: async () => {
        if (name === options.failingCollection) {
          throw new Error(`firestore unavailable: ${name}`)
        }
        return {
          docs: (collections[name] ?? []).map((doc, index) => {
            const { id, ...rest } = doc
            return {
              id: (id as string) ?? `${name}-${index}`,
              data: () => rest,
            }
          }),
        }
      },
    }),
  }
}

beforeAll(async () => {
  // Nitro auto-imports are bare identifiers at runtime; provide them as globals
  // before the route module is evaluated (it calls defineCachedEventHandler at
  // import time and useFirestore() inside the handler).
  vi.stubGlobal('defineCachedEventHandler', (handler: unknown) => handler)
  vi.stubGlobal('useFirestore', useFirestore)
  contentHandler = (await import('../../server/api/content.get')).default
})

beforeEach(() => {
  useFirestore.mockReset()
})

describe('/api/content fallback behaviour', () => {
  it('returns the bundled seed content when no Firestore instance is configured', async () => {
    useFirestore.mockReturnValue(null)

    const result = await contentHandler()

    expect(result).toBe(seedContent)
  })

  it('returns the bundled seed content when a Firestore read throws', async () => {
    useFirestore.mockReturnValue(createDb({ failingCollection: 'skills' }))

    const result = await contentHandler()

    expect(result).toBe(seedContent)
  })

  it('falls back per-collection when a collection is empty', async () => {
    useFirestore.mockReturnValue(
      createDb({
        collections: {
          skills: [],
          experience: [],
          projects: [],
          currentWork: [],
          certifications: [],
        },
      }),
    )

    const result = await contentHandler()

    expect(result.skills).toEqual(seedContent.skills)
    expect(result.experience).toEqual(seedContent.experience)
    expect(result.projects).toEqual(seedContent.projects)
    expect(result.certifications).toEqual(seedContent.certifications)
  })

  it('does not fall back for currentWork, which may legitimately be empty', async () => {
    useFirestore.mockReturnValue(createDb({ collections: { currentWork: [] } }))

    const result = await contentHandler()

    expect(result.currentWork).toEqual([])
  })

  it('merges stored personal data over the seed defaults', async () => {
    useFirestore.mockReturnValue(
      createDb({ personal: { exists: true, data: { name: 'Stored Name' } } }),
    )

    const result = await contentHandler()

    expect(result.personal.name).toBe('Stored Name')
    expect(result.personal.email).toBe(seedContent.personal.email)
  })

  it('falls back to seed personal data when config/site is missing', async () => {
    useFirestore.mockReturnValue(createDb({ personal: { exists: false } }))

    const result = await contentHandler()

    expect(result.personal).toEqual(seedContent.personal)
  })
})

describe('/api/content collection ordering', () => {
  it('sorts documents by their order field ascending', async () => {
    useFirestore.mockReturnValue(
      createDb({
        collections: {
          skills: [
            { id: 'b', name: 'B', category: 'X', order: 2 },
            { id: 'a', name: 'A', category: 'X', order: 1 },
            { id: 'c', name: 'C', category: 'X', order: 3 },
          ],
        },
      }),
    )

    const result = await contentHandler()

    expect(result.skills.map((skill) => skill.id)).toEqual(['a', 'b', 'c'])
  })

  it('treats a missing order as 0 so it sorts first', async () => {
    useFirestore.mockReturnValue(
      createDb({
        collections: {
          skills: [
            { id: 'with-order', name: 'With order', category: 'X', order: 5 },
            { id: 'no-order', name: 'No order', category: 'X' },
          ],
        },
      }),
    )

    const result = await contentHandler()

    expect(result.skills.map((skill) => skill.id)).toEqual(['no-order', 'with-order'])
  })

  it('prefers stored collections over seed content when records exist', async () => {
    useFirestore.mockReturnValue(
      createDb({
        collections: {
          projects: [{ id: 'stored', title: 'Stored project', order: 1 }],
        },
      }),
    )

    const result = await contentHandler()

    expect(result.projects).toHaveLength(1)
    expect(result.projects[0].id).toBe('stored')
  })
})
