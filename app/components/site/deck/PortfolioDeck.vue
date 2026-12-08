<script setup lang="ts">
defineProps<{ name?: string }>()

const { sections, index, current, atStart, atEnd, goTo, next, previous } = useDeck()

// The arrows advertise their destination rather than "Back"/"Next", so the
// label tells you where you are going before you click.
const previousSection = computed(() => (index.value > 0 ? sections[index.value - 1] : null))
const nextSection = computed(() =>
  index.value < sections.length - 1 ? sections[index.value + 1] : null,
)

// Arrow keys and PageUp/PageDown are the expected ways to move a deck. They are
// ignored while typing or when a modifier is held, so form fields and browser
// shortcuts keep working.
const KEY_FORWARD = new Set(['ArrowRight', 'ArrowDown', 'PageDown'])
const KEY_BACK = new Set(['ArrowLeft', 'ArrowUp', 'PageUp'])

function isTyping(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null
  if (!el) return false
  const tag = el.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable
}

function onKeydown(event: KeyboardEvent) {
  if (event.metaKey || event.ctrlKey || event.altKey) return
  if (isTyping(event.target)) return

  if (KEY_FORWARD.has(event.key)) {
    if (atEnd.value) return
    event.preventDefault()
    next()
  } else if (KEY_BACK.has(event.key)) {
    if (atStart.value) return
    event.preventDefault()
    previous()
  }
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onUnmounted(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <div class="deck">
    <!-- The name sits above the section words, on the same centre line, so the
         top of the page still says who this is without a logo. -->
    <div v-if="name" class="shell deck-brand">
      <h1 class="deck-brand-name">{{ name }}</h1>
    </div>

    <nav class="shell deck-navbar" aria-label="Sections">
      <div class="deck-sections">
        <button
          v-for="(section, i) in sections"
          :key="section.id"
          type="button"
          class="deck-dot"
          :class="{ 'deck-dot-active': i === index }"
          :aria-current="i === index ? 'true' : undefined"
          :aria-label="`Go to ${section.label}`"
          @click="goTo(i)"
        >
          {{ section.label }}
        </button>
      </div>
    </nav>

    <div
      class="deck-stage"
      role="region"
      :aria-label="`${current.label} — section ${index + 1} of ${sections.length}`"
    >
      <!-- Side arrows: bare chevron heads, no circle, no stick. -->
      <button
        v-if="previousSection"
        type="button"
        class="deck-side-arrow deck-side-arrow-back"
        :aria-label="`Previous: ${previousSection.label}`"
        :title="`Previous: ${previousSection.label}`"
        @click="previous"
      >
        <AppIcon name="chevron" :size="30" class="rotate-180" />
      </button>

      <button
        v-if="nextSection"
        type="button"
        class="deck-side-arrow deck-side-arrow-forward"
        :aria-label="`Next: ${nextSection.label}`"
        :title="`Next: ${nextSection.label}`"
        @click="next"
      >
        <AppIcon name="chevron" :size="30" />
      </button>
      <Transition name="deck-slide" mode="out-in">
        <div :key="current.id" class="deck-slide-pane">
          <slot :name="current.id" />
        </div>
      </Transition>
    </div>
  </div>
</template>

<style scoped>
/* Three rows: the name, the navigation row, then the slide. Only a slide that
   outgrows the stage scrolls internally. */
.deck {
  display: grid;
  grid-template-rows: auto auto minmax(0, 1fr);
  height: 100dvh;
  overflow: hidden;
}

.deck-brand {
  display: flex;
  align-items: center;
  justify-content: center;
  padding-top: 0.75rem;
}

/* Uppercase and tracked so it reads as a wordmark rather than repeating the
   large hero heading on the Home slide. */
.deck-brand-name {
  font-size: 1.0625rem;
  font-weight: 600;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: #f3f5f8;
  white-space: nowrap;
}

/* The nav row is just the section list now; the arrows live over the stage. */
.deck-navbar {
  display: flex;
  align-items: center;
  justify-content: center;
  padding-top: 0.7rem;
  padding-bottom: 0.7rem;
  border-bottom: 1px solid #282e39;
}

.deck-sections {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.125rem;
  min-width: 0;
}

/* Bare chevron heads pinned to the vertical centre of each edge. No circle, no
   fill — just the glyph, so the slide art stays unobstructed. */
.deck-side-arrow {
  position: absolute;
  top: 50%;
  z-index: 20;
  display: grid;
  place-items: center;
  padding: 0.5rem;
  transform: translateY(-50%);
  color: #78818f;
  transition: color 0.2s ease, transform 0.2s ease;
}
.deck-side-arrow:hover {
  color: #86c232;
}
.deck-side-arrow-back { left: 0.25rem; }
.deck-side-arrow-back:hover { transform: translate(-2px, -50%); }
.deck-side-arrow-forward { right: 0.25rem; }
.deck-side-arrow-forward:hover { transform: translate(2px, -50%); }

.deck-stage {
  position: relative;
  min-height: 0;
  overflow: hidden;
}

.deck-slide-pane {
  height: 100%;
  min-height: 0;
}

.deck-dot {
  flex-shrink: 0;
  border-radius: 0.5rem;
  padding: 0.4rem 0.8rem;
  font-size: 1rem;
  letter-spacing: 0.02em;
  color: #78818f;
  transition: background-color 0.2s ease, color 0.2s ease;
}
.deck-dot:hover { color: #f3f5f8; background-color: #1e232b; }
.deck-dot-active { color: #0f1115; background-color: #86c232; font-weight: 600; }

.deck-slide-enter-active,
.deck-slide-leave-active {
  transition: opacity 0.28s ease, transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);
}
.deck-slide-enter-from { opacity: 0; transform: translateX(2.5rem); }
.deck-slide-leave-to { opacity: 0; transform: translateX(-2.5rem); }

/* On a phone the section words wrap onto a second row; the bare chevrons stay
   hard against the edges so they never cover a card. */
@media (max-width: 639px) {
  .deck-brand-name { font-size: 0.9375rem; letter-spacing: 0.14em; }
  .deck-sections { gap: 0; }
  .deck-dot { padding: 0.3rem 0.45rem; font-size: 0.875rem; }
  .deck-side-arrow { padding: 0.25rem; }
  .deck-side-arrow-back { left: 0; }
  .deck-side-arrow-forward { right: 0; }
}

@media (prefers-reduced-motion: reduce) {
  .deck-slide-enter-active,
  .deck-slide-leave-active { transition: none; }
  .deck-slide-enter-from,
  .deck-slide-leave-to { transform: none; }
}
</style>
