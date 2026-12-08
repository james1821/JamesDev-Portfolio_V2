import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import FormField from '../../app/components/admin/FormField.vue'
import type { FieldSchema } from '../../app/components/admin/FormField.vue'

const field: FieldSchema = { key: 'bullets', label: 'Bullets', type: 'lines' }

function mountLines(initial: unknown = []) {
  return mount(FormField, {
    props: { field, modelValue: initial },
    global: { stubs: { ImageField: true } },
  })
}

describe('lines field editing', () => {
  it('lets Enter create a new line', async () => {
    const wrapper = mountLines()
    const textarea = wrapper.find('textarea')

    await textarea.setValue('First')
    await textarea.setValue('First\n')

    // The newline must survive on screen; this is the reported bug.
    expect((textarea.element as HTMLTextAreaElement).value).toBe('First\n')
  })

  it('keeps a trailing blank line while typing the next bullet', async () => {
    const wrapper = mountLines()
    const textarea = wrapper.find('textarea')

    await textarea.setValue('First\nSec')

    expect((textarea.element as HTMLTextAreaElement).value).toBe('First\nSec')
  })

  it('emits parsed bullets without blank entries', async () => {
    const wrapper = mountLines()
    const textarea = wrapper.find('textarea')

    await textarea.setValue('First\n\n  \nSecond')
    await nextTick()

    const emitted = wrapper.emitted('update:modelValue')
    expect(emitted?.at(-1)?.[0]).toEqual(['First', 'Second'])
  })

  it('shows an existing array as one line per bullet', () => {
    const wrapper = mountLines(['Alpha', 'Beta'])

    expect((wrapper.find('textarea').element as HTMLTextAreaElement).value).toBe('Alpha\nBeta')
  })

  it('adopts a new record when the parent swaps modelValue', async () => {
    const wrapper = mountLines(['Old'])
    await wrapper.setProps({ modelValue: ['New'] })

    expect((wrapper.find('textarea').element as HTMLTextAreaElement).value).toBe('New')
  })

  it('does not clobber an in-progress trailing newline on a redundant parent update', async () => {
    const wrapper = mountLines()
    const textarea = wrapper.find('textarea')

    await textarea.setValue('First\n')
    // A parent echoing back what it parsed must not reset the editor text.
    await wrapper.setProps({ modelValue: ['First'] })

    expect((textarea.element as HTMLTextAreaElement).value).toBe('First\n')
  })
})
