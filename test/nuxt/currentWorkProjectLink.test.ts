import { describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import type { Project } from '../../shared/types'
import CrudPanel from '../../app/components/admin/CrudPanel.vue'
import type { FieldSchema } from '../../app/components/admin/FormField.vue'

// useAdminCollection opens a Firestore subscription on mount; stub it so the
// component can render without a Firebase connection.
vi.mock('../../app/composables/useAdminCollection', () => ({
  useAdminCollection: () => ({
    items: { value: [] },
    loading: { value: false },
    error: { value: '' },
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
    move: vi.fn(),
    nextOrder: () => 1,
  }),
}))

vi.mock('../../app/composables/useAdminMode', () => ({
  useAdminMode: () => ({ isAdvanced: { value: true } }),
}))

function project(overrides: Partial<Project> = {}): Project {
  return {
    id: 'p1',
    title: 'RentRide',
    description: 'A rental platform.',
    image: 'https://img.test/rentride.png',
    tech: ['Nuxt'],
    demo: 'https://demo.test',
    github: '',
    featured: true,
    order: 1,
    ...overrides,
  }
}

const fields: FieldSchema[] = [
  { key: 'projectId', label: 'Link a project', type: 'project' },
  { key: 'title', label: 'Title', type: 'text', required: true },
  { key: 'description', label: 'Description', type: 'textarea', required: true },
  { key: 'image', label: 'Image', type: 'image' },
]

function mountPanel(projects: Project[]) {
  return mount(CrudPanel, {
    props: {
      collection: 'currentWork',
      title: 'Currently working on',
      description: '',
      fields,
      projects,
      fillFromProject: ['title', 'description', 'image'],
      labelKey: 'title',
    },
    global: {
      stubs: {
        // Render the passed value so the test can assert the image was filled.
        ImageField: {
          props: ['modelValue'],
          template: '<div class="image-stub">{{ modelValue }}</div>',
        },
        GalleryField: true,
        AppIcon: true,
      },
    },
  })
}

/** Opens the "Add" form. */
async function openForm(wrapper: ReturnType<typeof mountPanel>) {
  const add = wrapper.findAll('button').find((b) => b.text().includes('Add'))
  await add!.trigger('click')
  await nextTick()
}

const valueOf = (wrapper: ReturnType<typeof mountPanel>, key: string) =>
  wrapper.findAll('input, textarea, select').find((el) => el.attributes('id') === `field-${key}`)

describe('CrudPanel project linking', () => {
  it('lists one option per project plus a blank option', async () => {
    const wrapper = mountPanel([project(), project({ id: 'p2', title: 'Handmade' })])
    await openForm(wrapper)

    const options = valueOf(wrapper, 'projectId')!.findAll('option')
    expect(options).toHaveLength(3)
    expect(options.map((o) => o.text())).toEqual(['— Not linked —', 'RentRide', 'Handmade'])
  })

  it('fills blank fields from the chosen project', async () => {
    const wrapper = mountPanel([project()])
    await openForm(wrapper)

    await valueOf(wrapper, 'projectId')!.setValue('p1')
    await nextTick()

    expect((valueOf(wrapper, 'title')!.element as HTMLInputElement).value).toBe('RentRide')
    expect((valueOf(wrapper, 'description')!.element as HTMLTextAreaElement).value)
      .toBe('A rental platform.')
    expect(wrapper.find('.image-stub').text()).toBe('https://img.test/rentride.png')
  })

  it('keeps text the user already typed', async () => {
    const wrapper = mountPanel([project()])
    await openForm(wrapper)

    await valueOf(wrapper, 'title')!.setValue('My own title')
    await valueOf(wrapper, 'projectId')!.setValue('p1')
    await nextTick()

    expect((valueOf(wrapper, 'title')!.element as HTMLInputElement).value).toBe('My own title')
  })

  it('does nothing when the blank option is chosen', async () => {
    const wrapper = mountPanel([project()])
    await openForm(wrapper)

    await valueOf(wrapper, 'projectId')!.setValue('')
    await nextTick()

    expect((valueOf(wrapper, 'title')!.element as HTMLInputElement).value).toBe('')
  })

  it('swapping projects overwrites the previously filled fields', async () => {
    const wrapper = mountPanel([project(), project({ id: 'p2', title: 'Handmade', description: 'Flowers.', image: 'https://img.test/honey.png' })])
    await openForm(wrapper)

    await valueOf(wrapper, 'projectId')!.setValue('p1')
    await nextTick()
    await valueOf(wrapper, 'projectId')!.setValue('p2')
    await nextTick()

    expect((valueOf(wrapper, 'title')!.element as HTMLInputElement).value).toBe('Handmade')
    expect(wrapper.find('.image-stub').text()).toBe('https://img.test/honey.png')
  })
})
