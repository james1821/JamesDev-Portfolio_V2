<script setup lang="ts">
import type { Personal } from '#shared/types'

const props = defineProps<{
  personal: Personal
  yearsActive: number
  projectCount: number
}>()

const typed = ref('')
let timer: ReturnType<typeof setTimeout> | undefined

function type() {
  const full = props.personal.title
  if (typed.value.length >= full.length) return
  typed.value = full.slice(0, typed.value.length + 1)
  timer = setTimeout(type, 55)
}

onMounted(() => {
  // Phones get the finished line immediately. A growing string would reflow a
  // centred column and shove the buttons around while the page is loading.
  const narrow = window.matchMedia('(max-width: 1023px)').matches
  if (narrow || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    typed.value = props.personal.title
    return
  }
  timer = setTimeout(type, 400)
})

onUnmounted(() => clearTimeout(timer))
</script>

<template>
  <!-- Home doubles as contact: every way to reach out lives here, so the deck
       ends where it starts and there is no separate contact screen to fit. -->
  <div class="flex h-full min-h-0 flex-col">
    <div class="min-h-0 flex-1 overflow-y-auto overscroll-contain">
      <!-- Phones get their own composition: the portrait leads as a wide banner
           instead of a small circle, the actions become an even 2x2 grid rather
           than wrapping raggedly, and the stats sit in a single strip. -->
      <div class="flex h-full flex-col justify-center px-10 py-4 lg:hidden">
        <div class="relative mx-auto w-full max-w-sm">
          <div class="relative overflow-hidden rounded-2xl border border-line">
            <NuxtImg
              :src="personal.photo"
              :alt="`Portrait of ${personal.name}`"
              width="640"
              height="420"
              format="webp"
              preload
              loading="eager"
              fetchpriority="high"
              class="mobile-banner h-40 w-full object-cover object-[50%_22%]"
            />
            <!-- Scrim only over the bottom third so the face stays bright. -->
            <div
              class="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-ink to-transparent"
              aria-hidden="true"
            />
            <div class="absolute inset-x-0 bottom-0 p-4">
              <!-- The deck header already states the name, so the banner carries
                   the role line instead of repeating it. -->
              <p class="font-mono text-xs text-accent-soft">{{ personal.title }}</p>
            </div>
          </div>

          <p
            v-if="personal.availability"
            class="mt-3 inline-flex items-center gap-1.5 rounded-full border border-accent/30
                   bg-accent-wash px-2.5 py-1 font-mono text-2xs text-accent-soft"
          >
            <span class="h-1.5 w-1.5 animate-breathe rounded-full bg-accent" />
            {{ personal.availability }}
          </p>

          <p class="mt-2.5 line-clamp-4 text-[0.8125rem] leading-relaxed text-content">
            {{ personal.summary }}
          </p>

          <div class="mt-3 grid grid-cols-2 gap-2">
            <a :href="`mailto:${personal.email}`" class="btn-primary btn-sm justify-center">
              <AppIcon name="mail" :size="15" />
              Email
            </a>
            <a
              v-if="personal.linkedin"
              :href="personal.linkedin"
              target="_blank"
              rel="noopener"
              class="btn-secondary btn-sm justify-center"
            >
              <AppIcon name="linkedin" :size="15" />
              LinkedIn
            </a>
            <a
              v-if="personal.github"
              :href="personal.github"
              target="_blank"
              rel="noopener"
              class="btn-secondary btn-sm justify-center"
            >
              <AppIcon name="github" :size="15" />
              GitHub
            </a>
            <a
              v-if="personal.resume"
              :href="personal.resume"
              target="_blank"
              rel="noopener"
              class="btn-secondary btn-sm justify-center"
            >
              <AppIcon name="download" :size="15" />
              Resume
            </a>
          </div>

          <dl class="mt-3 grid grid-cols-2 divide-x divide-line border-y border-line">
            <div class="py-2.5 text-center">
              <dt class="text-2xs text-content-muted">Years shipping</dt>
              <dd class="mt-0.5 font-mono text-base text-content-strong">{{ yearsActive }}+</dd>
            </div>
            <div class="py-2.5 text-center">
              <dt class="text-2xs text-content-muted">Projects</dt>
              <dd class="mt-0.5 font-mono text-base text-content-strong">{{ projectCount }}</dd>
            </div>
          </dl>

          <p v-if="personal.location" class="mt-2 text-center text-2xs text-content-muted">
            Based in <span class="text-content-strong">{{ personal.location }}</span>
          </p>
        </div>
      </div>

      <!-- Laptop and up keeps the two-column hero. -->
      <div class="shell hidden h-full grid-cols-[1.45fr_1fr] items-center gap-12 py-5 lg:grid">
        <div class="min-w-0">
          <p
            v-if="personal.availability"
            class="inline-flex items-center gap-2 rounded-full border border-accent/30
                   bg-accent-wash px-3 py-1 font-mono text-2xs text-accent-soft"
          >
            <span class="h-1.5 w-1.5 animate-breathe rounded-full bg-accent" />
            {{ personal.availability }}
          </p>

          <!-- The deck header owns the page's h1, so this is a visual anchor only. -->
          <p class="mt-3 text-hero font-semibold">{{ personal.name }}</p>

          <p class="mt-1.5 font-mono text-lg text-accent-soft">
            <span>{{ typed }}</span>
            <span class="animate-caret" aria-hidden="true">_</span>
          </p>

          <p class="lede mt-4">{{ personal.summary }}</p>

          <div class="mt-5 flex flex-wrap items-center gap-2.5">
            <a :href="`mailto:${personal.email}`" class="btn-primary btn-sm">
              <AppIcon name="mail" :size="15" />
              {{ personal.email }}
            </a>
            <a
              v-if="personal.linkedin"
              :href="personal.linkedin"
              target="_blank"
              rel="noopener"
              class="btn-secondary btn-sm"
            >
              <AppIcon name="linkedin" :size="15" />
              LinkedIn
            </a>
            <a
              v-if="personal.github"
              :href="personal.github"
              target="_blank"
              rel="noopener"
              class="btn-secondary btn-sm"
            >
              <AppIcon name="github" :size="15" />
              GitHub
            </a>
            <a
              v-if="personal.resume"
              :href="personal.resume"
              target="_blank"
              rel="noopener"
              class="btn-ghost btn-sm"
            >
              <AppIcon name="download" :size="15" />
              Resume
            </a>
          </div>

          <dl class="mt-5 flex flex-wrap gap-x-9 gap-y-2 border-t border-line pt-4">
            <div>
              <dt class="text-2xs text-content-muted">Years shipping</dt>
              <dd class="mt-0.5 font-mono text-lg text-content-strong">{{ yearsActive }}+</dd>
            </div>
            <div>
              <dt class="text-2xs text-content-muted">Projects</dt>
              <dd class="mt-0.5 font-mono text-lg text-content-strong">{{ projectCount }}</dd>
            </div>
            <div v-if="personal.location">
              <dt class="text-2xs text-content-muted">Based in</dt>
              <dd class="mt-0.5 font-mono text-lg text-content-strong">{{ personal.location }}</dd>
            </div>
          </dl>
        </div>

        <div class="flex justify-end">
          <div class="relative">
            <div class="absolute -inset-3 rounded-full bg-accent/10 blur-2xl" aria-hidden="true" />
            <NuxtImg
              :src="personal.photo"
              :alt="`Portrait of ${personal.name}`"
              width="288"
              height="288"
              sizes="240px"
              format="webp"
              preload
              loading="eager"
              fetchpriority="high"
              class="relative h-56 w-56 rounded-full border border-line object-cover object-top"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Very short phones can't afford a tall banner; trim it before anything else. */
@media (max-width: 639px) and (max-height: 700px) {
  .mobile-banner { height: 6.25rem; }
}
</style>
