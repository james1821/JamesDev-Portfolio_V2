<script setup lang="ts">
import type { Experience, Skill } from '#shared/types'
import { findTechIcon } from '../../../utils/techIcon'

defineProps<{ experience: Experience[]; skills?: Skill[] }>()
</script>

<template>
  <SlideFrame
    eyebrow="History"
    title="Experience"
    intro="Roles in reverse-chronological order, with what I actually shipped in each."
  >
    <ol class="relative border-l border-line pl-5 sm:pl-7">
      <li v-for="job in experience" :key="job.id" class="relative pb-6 last:pb-0">
        <span
          class="absolute -left-[25px] top-1.5 h-3 w-3 rounded-full border-2 border-ink bg-accent sm:-left-[33px]"
          aria-hidden="true"
        />

        <div class="surface p-5">
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div class="flex items-center gap-3">
              <CompanyMark :name="job.company" :logo="job.companyLogo" :size="36" />
              <div>
                <h3 class="font-medium text-content-strong">{{ job.role }}</h3>
                <p class="text-sm text-content">{{ job.company }}</p>
              </div>
            </div>
            <p class="chip">{{ job.startDate }} – {{ job.endDate }}</p>
          </div>

          <p class="mt-4 text-sm leading-relaxed text-content">{{ job.description }}</p>

          <ul class="mt-3 flex flex-wrap gap-1.5" aria-label="Technologies used">
            <li v-for="tech in job.tech" :key="tech" class="chip">
              <img
                v-if="findTechIcon(tech, skills)"
                :src="findTechIcon(tech, skills)"
                :alt="`${tech} logo`"
                width="14"
                height="14"
                loading="lazy"
                decoding="async"
                class="mr-1 h-3.5 w-3.5 object-contain"
              />
              {{ tech }}
            </li>
          </ul>
        </div>
      </li>
    </ol>
  </SlideFrame>
</template>
