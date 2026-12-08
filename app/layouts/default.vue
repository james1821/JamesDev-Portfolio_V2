<script setup lang="ts">
import { usePortfolio } from '../composables/usePortfolio'

const { data: content } = await usePortfolio()

// The homepage is a fixed-height deck that manages its own chrome and
// navigation, so the shared header, footer and page scroll must not apply.
const route = useRoute()
const isDeck = computed(() => route.path === '/')

// Locking the document is what actually removes the scrollbar; the deck's own
// grid then fills exactly one viewport.
useHead({
  htmlAttrs: {
    class: () => (isDeck.value ? 'deck-mode' : ''),
  },
})
</script>

<template>
  <div class="flex min-h-screen flex-col" :class="isDeck ? 'h-screen overflow-hidden' : ''">
    <a
      href="#main"
      class="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50
             focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:text-ink"
    >
      Skip to content
    </a>

    <SiteHeader v-if="content && !isDeck" :personal="content.personal" />

    <main id="main" :class="isDeck ? 'min-h-0 flex-1 overflow-hidden' : 'flex-1'">
      <slot />
    </main>

    <SiteFooter v-if="content && !isDeck" :personal="content.personal" />
  </div>
</template>
