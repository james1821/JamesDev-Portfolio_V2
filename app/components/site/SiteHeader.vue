<script setup lang="ts">
import type { Personal } from '#shared/types'

const props = defineProps<{ personal: Personal }>()

// The site is a single deck at `/`; from the project pages these jump to the
// matching slide rather than a separate route.
const routes = [
  { to: '/', label: 'Home' },
  { to: '/?section=experience', label: 'Experience' },
  { to: '/?section=projects', label: 'Projects' },
  { to: '/?section=stack', label: 'Stack' },
  { to: '/?section=certifications', label: 'Certifications' },
]

const lifted = ref(false)

// The site's mark. Deliberately fixed, not derived from personal.name — a
// logo shouldn't silently change if the display name is edited in settings.
const LOGO_MARK = 'MJE'

function onScroll() {
  lifted.value = window.scrollY > 8
}

// Run once on mount so a page restored mid-scroll (refresh, back/forward)
// starts with the correct header state instead of a stale default.
onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
})
onUnmounted(() => window.removeEventListener('scroll', onScroll))
</script>

<template>
  <header
    class="sticky top-0 z-40 border-b transition-colors duration-300"
    :class="lifted ? 'border-line bg-ink/90 backdrop-blur-xl' : 'border-transparent bg-ink'"
  >
    <div class="shell flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3 md:h-16 md:flex-nowrap md:py-0">
      <NuxtLink
        to="/"
        class="flex items-center gap-2.5 font-mono text-sm font-bold tracking-tight text-content-strong"
      >
        <span class="grid h-8 w-8 place-items-center rounded-lg bg-accent text-ink text-xs font-bold">{{ LOGO_MARK }}</span>
        <span class="hidden sm:inline">{{ personal.name }}</span>
      </NuxtLink>

      <nav
        aria-label="Primary"
        class="order-3 flex w-full flex-wrap items-center justify-center gap-0.5 md:order-none md:w-auto md:flex-nowrap md:justify-start md:gap-1"
      >
        <NuxtLink
          v-for="route in routes"
          :key="route.to"
          :to="route.to"
          class="whitespace-nowrap rounded-lg px-1.5 py-2 text-xs text-content transition hover:bg-raised hover:text-content-strong md:px-3 md:text-sm"
          active-class="bg-raised text-content-strong"
          exact-active-class="bg-raised text-content-strong"
        >
          {{ route.label }}
        </NuxtLink>
      </nav>

      <div class="flex items-center gap-2">
        <a
          :href="personal.resume"
          target="_blank"
          rel="noopener"
          class="btn-primary btn-sm"
        >
          <AppIcon name="download" :size="15" />
          Resume
        </a>
      </div>
    </div>
  </header>
</template>
