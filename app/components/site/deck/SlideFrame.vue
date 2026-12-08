<script setup lang="ts">
defineProps<{ eyebrow: string; title: string; intro?: string }>()
</script>

<template>
  <div class="flex h-full min-h-0 flex-col">
    <!-- A slide taller than the stage scrolls internally. The page itself never
         scrolls, and the scrollbar is hidden globally, so a long slide stays
         reachable without shifting the layout. -->
    <div class="deck-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain">
      <div class="shell flex min-h-full flex-col py-6 sm:py-8">
        <header class="mb-6 shrink-0 sm:mb-8">
          <p class="font-mono text-2xs uppercase tracking-[0.18em] text-accent">{{ eyebrow }}</p>
          <h2 class="mt-2 text-title font-semibold">{{ title }}</h2>
          <p v-if="intro" class="lede mt-2">{{ intro }}</p>
        </header>

        <div class="min-h-0 flex-1">
          <slot />
        </div>
      </div>
    </div>
  </div>
</template>
