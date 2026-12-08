import { describe, expect, it, beforeEach } from 'vitest'
import { nextTick } from 'vue'
import { clearNuxtState } from '#app'
import { useAdminMode } from '../../app/composables/useAdminMode'

// useState initialisers run once per app instance; clearing state between tests
// is what makes the stored value get re-read.
describe('useAdminMode', () => {
  beforeEach(() => {
    localStorage.clear()
    clearNuxtState()
  })

  it('defaults to simple mode when nothing is stored', () => {
    const { mode, isAdvanced } = useAdminMode()

    expect(mode.value).toBe('simple')
    expect(isAdvanced.value).toBe(false)
  })

  it('switches to advanced and exposes isAdvanced', async () => {
    const { mode, isAdvanced, setMode } = useAdminMode()

    setMode('advanced')
    await nextTick()

    expect(mode.value).toBe('advanced')
    expect(isAdvanced.value).toBe(true)
  })

  it('persists the chosen mode to localStorage', () => {
    const { setMode } = useAdminMode()

    setMode('advanced')

    expect(localStorage.getItem('admin-mode')).toBe('advanced')
  })

  it('restores a stored mode on first use', () => {
    localStorage.setItem('admin-mode', 'advanced')

    const { mode } = useAdminMode()

    expect(mode.value).toBe('advanced')
  })

  it('ignores an unrecognised stored value', () => {
    localStorage.setItem('admin-mode', 'bogus')

    const { mode } = useAdminMode()

    expect(mode.value).toBe('simple')
  })
})
