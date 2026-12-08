import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import type { Project } from '../../shared/types'
import ProjectDetail from '../../app/components/site/ProjectDetail.vue'

function project(overrides: Partial<Project> = {}): Project {
  return {
    id: 'p1',
    title: 'Test Project',
    description: 'A short card description.',
    image: '',
    tech: [],
    demo: '',
    github: '',
    featured: true,
    order: 1,
    ...overrides,
  }
}

const stubs = { NuxtImg: true, AppIcon: true }

function render(overrides: Partial<Project> = {}) {
  return mount(ProjectDetail, {
    props: { project: project(overrides), skills: [] },
    global: { stubs },
  })
}

describe('ProjectDetail', () => {
  it('renders the long description, one paragraph per entry', () => {
    const wrapper = render({ longDescription: ['First para.', 'Second para.'] })

    expect(wrapper.text()).toContain('First para.')
    expect(wrapper.text()).toContain('Second para.')
  })

  it('renders one figure per gallery screenshot', () => {
    const wrapper = render({ gallery: ['https://img/1.png', 'https://img/2.png'] })

    expect(wrapper.findAll('figure')).toHaveLength(2)
  })

  it('omits the screenshots section when there is no gallery', () => {
    expect(render().findAll('figure')).toHaveLength(0)
  })

  it('renders highlights as a checklist', () => {
    const wrapper = render({ highlights: ['Does a thing', 'Does another'] })

    expect(wrapper.text()).toContain('Does a thing')
    expect(wrapper.text()).toContain('Does another')
  })

  it('shows a fallback line when the long description is missing', () => {
    expect(render().text()).toContain('A longer write-up for this project is on its way')
  })

  it('does not show the fallback when a long description exists', () => {
    expect(render({ longDescription: ['Real content.'] }).text())
      .not.toContain('A longer write-up')
  })

  it('links out to the live site and repository', () => {
    const wrapper = render({ demo: 'https://demo.test', github: 'https://gh.test/repo' })

    const hrefs = wrapper.findAll('a').map((a) => a.attributes('href'))
    expect(hrefs).toContain('https://demo.test')
    expect(hrefs).toContain('https://gh.test/repo')
  })

  it('omits outbound links when none are set', () => {
    expect(render().findAll('a')).toHaveLength(0)
  })

  it('renders every technology chip', () => {
    const wrapper = render({ tech: ['Nuxt', 'Firebase'] })

    expect(wrapper.findAll('.chip')).toHaveLength(2)
  })

  it('handles a project with no optional fields at all', () => {
    // Every optional field is undefined here; the page must not throw.
    expect(() => render()).not.toThrow()
  })
})
