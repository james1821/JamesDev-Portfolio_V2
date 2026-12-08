<script setup lang="ts">
import type { Project, Skill } from '#shared/types'

defineProps<{ projects: Project[]; skills?: Skill[] }>()
</script>

<template>
  <SlideFrame
    eyebrow="Work"
    title="Projects"
    intro="Client work and personal builds. Open any card for the full write-up and screenshots."
  >
    <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <ProjectCard
        v-for="(project, index) in projects"
        :key="project.id"
        :project="project"
        :skills="skills"
        :eager="index < 3"
      />
    </div>
  </SlideFrame>
</template>
