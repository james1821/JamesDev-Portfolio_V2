/**
 * URL-safe slug. Used for project detail routes, so it has to be stable and
 * predictable: lowercase, alphanumerics, single hyphens, no leading/trailing
 * hyphen.
 */
export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/**
 * The slug for a project's detail page. An explicit slug wins, falling back to
 * the title, then the record id — so every project has a usable URL even
 * before anyone edits it.
 */
export function projectSlug(project: { id: string; title: string; slug?: string }): string {
  return slugify(project.slug ?? '') || slugify(project.title) || project.id
}
