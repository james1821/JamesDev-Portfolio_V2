/**
 * Normalises an external URL typed into admin.
 *
 * A bare host like `myapp.vercel.app` would otherwise be treated as a relative
 * path by the browser and resolve against this site, so a scheme is added when
 * one is missing. Blank input returns an empty string so callers can use it
 * directly in `v-if`.
 */
export function externalUrl(value: string | null | undefined): string {
  const raw = (value ?? '').trim()
  if (!raw) return ''

  // Anything already carrying a scheme is left alone, including mailto: and
  // protocol-relative //host forms, which the browser resolves correctly.
  if (/^[a-z][a-z0-9+.-]*:/i.test(raw) || raw.startsWith('//')) return raw

  return `https://${raw.replace(/^\/+/, '')}`
}

/** True when the value points at a public repository. Used for the Source link. */
export function isRepoUrl(value: string | null | undefined): boolean {
  const url = externalUrl(value)
  if (!url) return false
  try {
    const host = new URL(url).hostname.toLowerCase()
    return host === 'github.com' || host.endsWith('.github.com')
  } catch {
    return false
  }
}
