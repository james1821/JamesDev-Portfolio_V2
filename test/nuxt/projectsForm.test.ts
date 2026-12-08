import { describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import CrudPanel from '../../app/components/admin/CrudPanel.vue'
import type { FieldSchema } from '../../app/components/admin/FormField.vue'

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

// The projects form is where the link fields live, so this guards the original
// bug: they existed in the schema but were filtered out of the form.
const fields: FieldSchema[] = [
  { key: 'title', label: 'Title', type: 'text', required: true },
  { key: 'demo', label: 'Live site URL', type: 'url' },
  { key: 'github', label: 'Source code URL', type: 'url' },
  { key: 'tech', label: 'Technologies', type: 'tags' },
  { key: 'longDescription', label: 'Long description', type: 'paragraphs' },
]

function mountPanel() {
  return mount(CrudPanel, {
    props: {
      collection: 'projects',
      title: 'Projects',
      description: '',
      fields,
      labelKey: 'title',
    },
    global: {
      stubs: { ImageField: true, GalleryField: true, AppIcon: true },
    },
  })
}

async function openForm() {
  const wrapper = mountPanel()
  await wrapper.find('button').trigger('click')
  return wrapper
}

describe('projects admin form', () => {
  it('renders every field in the schema once the form is open', async () => {
    const wrapper = await openForm()

    const labels = wrapper.findAll('.field-label').map((node) => node.text().replace(/\s*\*$/, ''))
    for (const field of fields) {
      expect(labels).toContain(field.label)
    }
  })

  it('exposes the live site URL field', async () => {
    const wrapper = await openForm()

    expect(wrapper.find('#field-demo').exists()).toBe(true)
    expect(wrapper.text()).toContain('Live site URL')
  })

  it('exposes the source code URL field', async () => {
    const wrapper = await openForm()

    expect(wrapper.find('#field-github').exists()).toBe(true)
    expect(wrapper.text()).toContain('Source code URL')
  })

  it('renders a url input for each link field', async () => {
    const wrapper = await openForm()

    expect(wrapper.find('#field-demo').attributes('type')).toBe('url')
    expect(wrapper.find('#field-github').attributes('type')).toBe('url')
  })
})
