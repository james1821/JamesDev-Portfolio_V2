import { describe, expect, it, vi } from 'vitest'
import { ref } from 'vue'
import { mockNuxtImport } from '@nuxt/test-utils/runtime'
import type { PortfolioContent } from '../../shared/types'

const { useFetchMock } = vi.hoisted(() => ({ useFetchMock: vi.fn() }))
mockNuxtImport('useFetch', () => useFetchMock)

const { usePortfolio, useFeaturedProjects, useActiveWork } = await import(
  '../../app/composables/usePortfolio'
)

function buildContent(): PortfolioContent {
  return {
    personal: {
      name: 'Test Person',
      title: 'Developer',
      summary: 'Summary',
      photo: '',
      email: 'test@example.com',
      linkedin: '',
      github: '',
      resume: '',
    },
    skills: [],
    experience: [],
    projects: [
      {
        id: 'p1',
        title: 'Featured A',
        description: '',
        image: '',
        tech: [],
        demo: '',
        github: '',
        featured: true,
        order: 1,
      },
      {
        id: 'p2',
        title: 'Not featured',
        description: '',
        image: '',
        tech: [],
        demo: '',
        github: '',
        featured: false,
        order: 2,
      },
      {
        id: 'p3',
        title: 'Featured B',
        description: '',
        image: '',
        tech: [],
        demo: '',
        github: '',
        featured: true,
        order: 3,
      },
    ],
    currentWork: [
      {
        id: 'w1',
        title: 'Active A',
        description: '',
        image: '',
        active: true,
        order: 1,
      },
      {
        id: 'w2',
        title: 'Inactive',
        description: '',
        image: '',
        active: false,
        order: 2,
      },
      {
        id: 'w3',
        title: 'Active B',
        description: '',
        image: '',
        active: true,
        order: 3,
      },
      {
        id: 'w4',
        title: 'Active C',
        description: '',
        image: '',
        active: true,
        order: 4,
      },
    ],
    certifications: [],
  }
}

describe('usePortfolio', () => {
  it('fetches /api/content with a stable key and null default', () => {
    useFetchMock.mockReturnValue({ data: ref(null) })

    usePortfolio()

    expect(useFetchMock).toHaveBeenCalledTimes(1)
    const [url, options] = useFetchMock.mock.calls[0]!
    expect(url).toBe('/api/content')
    expect(options).toMatchObject({
      key: 'portfolio-content',
      default: expect.any(Function),
    })
    expect(options!.default()).toBeNull()
  })
})

describe('useFeaturedProjects', () => {
  it('returns only projects flagged as featured', () => {
    const content = ref<PortfolioContent | null>(buildContent())

    const result = useFeaturedProjects(content)

    expect(result.value.map((project) => project.id)).toEqual(['p1', 'p3'])
  })

  it('returns an empty array when content is null', () => {
    const content = ref<PortfolioContent | null>(null)

    expect(useFeaturedProjects(content).value).toEqual([])
  })

  it('reacts to content becoming available', () => {
    const content = ref<PortfolioContent | null>(null)
    const featured = useFeaturedProjects(content)

    expect(featured.value).toEqual([])
    content.value = buildContent()
    expect(featured.value.map((project) => project.id)).toEqual(['p1', 'p3'])
  })

  it('does not mutate the source project list', () => {
    const data = buildContent()
    const content = ref<PortfolioContent | null>(data)

    useFeaturedProjects(content)

    expect(data.projects).toHaveLength(3)
  })
})

describe('useActiveWork', () => {
  it('returns only active items', () => {
    const content = ref<PortfolioContent | null>(buildContent())

    const result = useActiveWork(content)

    expect(result.value.map((work) => work.id)).toEqual(['w1', 'w3'])
  })

  it('caps the result at two items in source order', () => {
    const data = buildContent()
    data.currentWork = [
      { id: 'w1', title: 'Active A', description: '', image: '', active: true, order: 1 },
      { id: 'w2', title: 'Active B', description: '', image: '', active: true, order: 2 },
      { id: 'w3', title: 'Active C', description: '', image: '', active: true, order: 3 },
    ]

    expect(useActiveWork(ref(data)).value.map((work) => work.id)).toEqual(['w1', 'w2'])
  })

  it('returns an empty array when content is null', () => {
    expect(useActiveWork(ref<PortfolioContent | null>(null)).value).toEqual([])
  })
})
