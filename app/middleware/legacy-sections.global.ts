// The site is one page now; the old per-section URLs forward to the matching
// slide so existing links and search results keep working.
//
// Registered globally, so it must ignore everything it doesn't explicitly own —
// in particular /projects/<slug>, which is still a real page.
export default defineNuxtRouteMiddleware((to) => {
  const map: Record<string, string> = {
    '/experience': 'experience',
    '/stack': 'stack',
    '/certifications': 'certifications',
    '/projects': 'projects',
  }

  const section = map[to.path]
  if (!section) return

  return navigateTo({ path: '/', query: { ...to.query, section } }, { redirectCode: 301 })
})
