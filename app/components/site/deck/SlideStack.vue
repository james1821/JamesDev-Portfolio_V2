<script setup lang="ts">
import type { Skill } from '#shared/types'

const props = defineProps<{ skills: Skill[] }>()

const grouped = computed(() => {
  const groups = new Map<string, Skill[]>()
  for (const skill of props.skills) {
    const bucket = groups.get(skill.category) ?? []
    bucket.push(skill)
    groups.set(skill.category, bucket)
  }
  return [...groups.entries()]
})
</script>

<template>
  <SlideFrame
    eyebrow="Toolkit"
    title="Stack"
    intro="What I reach for, grouped by where it sits in a project."
  >
    <div class="space-y-6">
      <section v-for="[category, group] in grouped" :key="category">
        <h3 class="mb-3 text-sm font-medium text-content-strong">{{ category }}</h3>
        <ul class="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
          <li
            v-for="skill in group"
            :key="skill.id"
            class="surface flex items-center gap-2.5 p-3"
          >
            <img
              v-if="skill.icon"
              :src="skill.icon"
              alt=""
              width="20"
              height="20"
              loading="lazy"
              decoding="async"
              class="h-5 w-5 object-contain"
            />
            <span class="text-sm text-content-strong">{{ skill.name }}</span>
          </li>
        </ul>
      </section>
    </div>
  </SlideFrame>
</template>
