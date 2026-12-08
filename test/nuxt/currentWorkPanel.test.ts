import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import type { CurrentWork } from '../../shared/types'
import CurrentWorkPanel from '../../app/components/site/CurrentWorkPanel.vue'

const stubs = {
  NuxtImg: true,
  AppIcon: true,
  // Render a real anchor so href/target can be asserted.
  NuxtLink: {
    props: ['to'],
    template: '<a :href="to"><slot /></a>',
  },
}

function work(overrides: Partial<CurrentWork> = {}): CurrentWork {
  return {
    id: 'w1',
    title: 'RentRide',
    description: 'A rental platform.',
    image: '',
    active: true,
    order: 1,
    ...overrides,
  }
}

function render(items: CurrentWork[]) {
  return mount(CurrentWorkPanel, {
    props: { items },
    global: { stubs },
  })
}

describe('CurrentWorkPanel bullets and link', () => {
  it('renders one list item per bullet', () => {
    const wrapper = render([work({ bullets: ['Polishing the UI', 'Fixing bugs'] })])

    const bullets = wrapper.findAll('li')
    expect(bullets).toHaveLength(2)
    expect(bullets[0]!.text()).toBe('Polishing the UI')
    expect(bullets[1]!.text()).toBe('Fixing bugs')
  })

  it('omits the list when there are no bullets', () => {
    expect(render([work()]).find('ul').exists()).toBe(false)
  })

  it('omits the list when bullets is an empty array', () => {
    expect(render([work({ bullets: [] })]).find('ul').exists()).toBe(false)
  })

  it('renders the project link with safe external attributes', () => {
    const wrapper = render([work({ link: 'https://example.com/demo' })])

    const link = wrapper.find('a')
    expect(link.exists()).toBe(true)
    expect(link.attributes('href')).toBe('https://example.com/demo')
    expect(link.attributes('target')).toBe('_blank')
    expect(link.attributes('rel')).toBe('noopener')
  })

  it('omits the link when none is set', () => {
    expect(render([work()]).find('a').exists()).toBe(false)
  })

  it('renders nothing at all when there are no items', () => {
    expect(render([]).find('section').exists()).toBe(false)
  })

  it('still renders the description alongside bullets', () => {
    const wrapper = render([work({ bullets: ['One'] })])

    expect(wrapper.text()).toContain('A rental platform.')
    expect(wrapper.text()).toContain('One')
  })
})

describe('CurrentWorkPanel project linking', () => {
  const projects = [
    {
      id: 'p1',
      title: 'RentRide',
      description: '',
      image: '',
      tech: [],
      demo: '',
      github: '',
      featured: true,
      order: 1,
    },
  ]

  function renderWithProjects(items: CurrentWork[]) {
    return mount(CurrentWorkPanel, { props: { items, projects }, global: { stubs } })
  }

  it('links to the project page when a project is linked', () => {
    const wrapper = renderWithProjects([work({ projectId: 'p1' })])

    const link = wrapper.find('a')
    expect(link.exists()).toBe(true)
    expect(link.attributes('href')).toBe('/projects/rentride')
    // Internal navigation should not open a new tab.
    expect(link.attributes('target')).toBeUndefined()
  })

  it('falls back to the raw link when no project is linked', () => {
    const wrapper = renderWithProjects([work({ link: 'https://example.com/x' })])

    const link = wrapper.find('a')
    expect(link.attributes('href')).toBe('https://example.com/x')
    expect(link.attributes('target')).toBe('_blank')
  })

  it('uses the explicit project slug when one is set', () => {
    const custom = [{ ...projects[0]!, slug: 'custom-slug' }]
    const wrapper = mount(CurrentWorkPanel, {
      props: { items: [work({ projectId: 'p1' })], projects: custom },
      global: { stubs },
    })

    expect(wrapper.find('a').attributes('href')).toBe('/projects/custom-slug')
  })

  it('falls back to the raw link when the linked project no longer exists', () => {
    const wrapper = renderWithProjects([
      work({ projectId: 'deleted-id', link: 'https://example.com/fallback' }),
    ])

    expect(wrapper.find('a').attributes('href')).toBe('https://example.com/fallback')
  })

  it('renders no link at all when nothing is linked', () => {
    expect(renderWithProjects([work()]).find('a').exists()).toBe(false)
  })
})
