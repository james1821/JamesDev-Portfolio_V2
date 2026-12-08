<script setup lang="ts">
import type { BubbleMessage } from '#shared/bubble'

const props = defineProps<{
  messages: readonly BubbleMessage[]
  /** Announced to screen readers so the bubble is clear out of context. */
  speaker: string
  /**
   * Where the tail points, so it always aims at the portrait: `bottom` when the
   * photo sits below the bubble, `left` when it sits beside it, `top` when it
   * sits above.
   */
  tail?: 'bottom' | 'left' | 'top'
}>()

/**
 * The whole script is shown as a thread, the way a conversation actually looks:
 * the greeting first, then one project per line. Lines appear in sequence so it
 * reads as someone talking, without hiding the projects behind a click.
 *
 * `visible` counts how many lines have landed. Every line is in the DOM from the
 * first frame, so the thread already has its final height and never reflows.
 */
const visible = ref(0)
let timers: ReturnType<typeof setTimeout>[] = []

function clearTimers() {
  timers.forEach(clearTimeout)
  timers = []
}

function run() {
  clearTimers()
  visible.value = 0

  // Nothing animates until the browser has laid the thread out at its final
  // size, so the slide never resizes after paint.
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    visible.value = props.messages.length
    return
  }

  props.messages.forEach((_, i) => {
    timers.push(setTimeout(() => { visible.value = i + 1 }, 260 + i * 620))
  })
}

onMounted(run)
onUnmounted(clearTimers)
// Content arrives with the page payload; if it changes, start the thread again.
watch(() => props.messages, run)
</script>

<template>
  <div class="bubble" :class="`bubble-tail-${tail ?? 'bottom'}`">
    <div class="bubble-body" role="status" aria-live="polite" :aria-label="`${speaker} says`">
      <ul class="bubble-thread">
        <!-- Every line is rendered at full size from the first frame and only
             its opacity animates. Reserving the space up front means lines
             arriving never resize the bubble or nudge the rest of the slide,
             which is what caused the layout shift. -->
        <li
          v-for="(message, i) in messages"
          :key="message.id"
          class="bubble-line"
          :class="{ 'bubble-line-in': i < visible, 'bubble-line-greeting': i === 0 }"
        >
          <span v-if="message.title" class="bubble-head">
            <span class="bubble-title">{{ message.title }}</span>
            <!-- Each project links from its own line, rather than one shared
                 button that could only ever point at a single project. -->
            <NuxtLink
              v-if="message.href && message.href.startsWith('/')"
              :to="message.href"
              class="bubble-link"
              :aria-label="`Read more about ${message.title}`"
            >
              <AppIcon name="arrow" :size="12" />
            </NuxtLink>
            <a
              v-else-if="message.href"
              :href="message.href"
              target="_blank"
              rel="noopener"
              class="bubble-link"
              :aria-label="`Open ${message.title}`"
            >
              <AppIcon name="external" :size="12" />
            </a>
          </span>

          <!-- The spoken intro, when one is authored. Most projects lead with
               the points below instead. -->
          <span v-if="message.text" class="bubble-text">{{ message.text }}</span>

          <!-- What you are working on, as a dotted list. -->
          <ul v-if="message.bullets?.length" class="bubble-list">
            <li v-for="bullet in message.bullets" :key="bullet" class="bubble-item">
              <span class="bubble-bullet" aria-hidden="true" />
              <span>{{ bullet }}</span>
            </li>
          </ul>
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
/* Comic-panel speech bubble: solid surface, defined border, rounded corners,
   with a rotated-square tail pointing down at the portrait. */
.bubble {
  --bubble-bg: #1e232b;
  --bubble-line: #3a424f;

  position: relative;
  width: 100%;
  max-width: 22rem;
}

.bubble-body {
  display: flex;
  flex-direction: column;
  gap: 0.7rem;
  padding: 0.85rem 1rem 0.75rem;
  border: 1px solid var(--bubble-line);
  border-radius: 1rem;
  background-color: var(--bubble-bg);
  box-shadow: 0 18px 40px -28px rgba(0, 0, 0, 0.95);
}

.bubble-thread {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
  /* No overflow box: every line is rendered up front, so there is nothing to
     scroll and the bubble is already its final height on first paint. */
}

.bubble-line {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  /* Only the opacity animates. Anything that changes geometry here (height,
     margin, transform on the element itself) would shift the slide as lines
     land, which is the jump we are removing. */
  opacity: 0;
  transition: opacity 0.3s ease;
}
.bubble-line-in { opacity: 1; }

/* Title and its link share a row, so each project carries its own destination. */
.bubble-head {
  display: flex;
  align-items: center;
  gap: 0.4rem;
}

.bubble-title {
  font-family: "Space Mono", ui-monospace, monospace;
  font-size: 0.625rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: #a8dc5f;
}

.bubble-text {
  font-size: 0.8125rem;
  line-height: 1.5;
  color: #f3f5f8;
  text-wrap: pretty;
}

/* Greeting is the part that would be spoken first, so it reads a touch larger. */
.bubble-line-greeting .bubble-text {
  font-size: 0.875rem;
  line-height: 1.55;
}

/* "What you are working on" points. Gap is a touch tighter than the thread gap
   so the bullets read as belonging to the project name above them. */
.bubble-list {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  margin-top: 0.1rem;
}

.bubble-item {
  display: flex;
  gap: 0.45rem;
  font-size: 0.8125rem;
  line-height: 1.45;
  color: #aeb7c4;
  text-wrap: pretty;
}

/* Dot marker, aligned to the first line of text rather than the box. */
.bubble-bullet {
  flex-shrink: 0;
  width: 0.28rem;
  height: 0.28rem;
  margin-top: 0.45rem;
  border-radius: 9999px;
  background-color: #86c232;
}

/* Sits next to the project name, so it stays small and icon-led. */
.bubble-link {
  display: inline-flex;
  align-items: center;
  border-radius: 9999px;
  color: #78818f;
  transition: color 0.2s ease;
}
.bubble-link:hover { color: #f3f5f8; }

/* Tail: sits on the bubble's lower edge so it reads as speech from the
   portrait. Two borders are drawn to continue the panel outline. */
.bubble::after {
  content: '';
  position: absolute;
  width: 0.8rem;
  height: 0.8rem;
  transform: rotate(45deg);
  background-color: var(--bubble-bg);
}

.bubble-tail-bottom::after {
  bottom: -0.4rem;
  /* Centred so the tail lands on the portrait even though the bubble is wider
     than the circular photo it points at. */
  left: 50%;
  margin-left: -1.6rem;
  border-right: 1px solid var(--bubble-line);
  border-bottom: 1px solid var(--bubble-line);
  border-bottom-right-radius: 3px;
}

/* Phone layout puts the portrait above the bubble, so the tail flips up. */
.bubble-tail-top::after {
  top: -0.4rem;
  left: 1.6rem;
  border-left: 1px solid var(--bubble-line);
  border-top: 1px solid var(--bubble-line);
  border-top-left-radius: 3px;
}

/* Messaging-thread layout on a phone: avatar on the left, tail points at it. */
.bubble-tail-left::after {
  top: 1.5rem;
  left: -0.4rem;
  border-left: 1px solid var(--bubble-line);
  border-bottom: 1px solid var(--bubble-line);
  border-bottom-left-radius: 3px;
}

@media (prefers-reduced-motion: reduce) {
  .bubble-line { transition: none; }
}
</style>
