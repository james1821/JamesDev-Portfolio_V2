<script setup lang="ts">
import { usePortfolio, useFeaturedProjects } from '../composables/usePortfolio'
import { bubbleScript } from '#shared/bubble'

const { data: content } = await usePortfolio()

usePageSeo(content, {
  path: '/',
  title: () => content.value?.personal.title ?? 'Full-Stack Web Developer',
  description: () => content.value?.personal.summary
    ?? 'Full-stack developer building and maintaining production web applications.',
  image: () => content.value?.personal.photo,
  type: 'profile',
})

const yearsActive = computed(() => {
  const earliest = content.value?.experience
    .map((job) => Number.parseInt(job.startDate.match(/\d{4}/)?.[0] ?? '', 10))
    .filter(Number.isFinite)
    .sort((a, b) => a - b)[0]
  return earliest ? Math.max(1, new Date().getFullYear() - earliest) : 2
})

// Featured first, then the rest, so the projects slide is never empty-looking.
const orderedProjects = computed(() => {
  const all = content.value?.projects ?? []
  const featured = useFeaturedProjects(content).value
  const rest = all.filter((project) => !featured.some((f) => f.id === project.id))
  return [...featured, ...rest]
})

// The speech bubble introduces each active project in turn. Built here so the
// slide stays presentational and the logic stays testable on its own.
const bubble = computed(() =>
  content.value
    ? bubbleScript(content.value.personal, content.value.currentWork, content.value.projects)
    : [],
)
</script>

<template>
  <div v-if="content">
    <PortfolioDeck :name="content.personal.name">
      <template #home>
        <SlideHome
          :personal="content.personal"
          :years-active="yearsActive"
          :project-count="content.projects.length"
          :bubble="bubble"
        />
      </template>

      <template #projects>
        <SlideProjects :projects="orderedProjects" :skills="content.skills" />
      </template>

      <template #experience>
        <SlideExperience :experience="content.experience" :skills="content.skills" />
      </template>

      <template #stack>
        <SlideStack :skills="content.skills" />
      </template>

      <template #certifications>
        <SlideCertifications :certifications="content.certifications" />
      </template>
    </PortfolioDeck>
  </div>
</template>
