export type AdminMode = 'simple' | 'advanced'

const STORAGE_KEY = 'admin-mode'

function readStored(): AdminMode | null {
  if (!import.meta.client) return null
  const value = localStorage.getItem(STORAGE_KEY)
  return value === 'simple' || value === 'advanced' ? value : null
}

/**
 * The editor mode is shared across every admin screen, so it lives in Nuxt
 * state rather than in a component ref. Simple mode trims optional fields;
 * Advanced shows everything. The choice is per-browser, not per-section.
 */
export function useAdminMode() {
  const mode = useState<AdminMode>('admin-mode', () => readStored() ?? 'simple')

  const isAdvanced = computed(() => mode.value === 'advanced')

  function setMode(next: AdminMode) {
    mode.value = next
    if (import.meta.client) localStorage.setItem(STORAGE_KEY, next)
  }

  return { mode, isAdvanced, setMode }
}
