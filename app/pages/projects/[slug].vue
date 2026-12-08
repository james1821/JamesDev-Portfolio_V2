<script setup lang="ts">
import { usePortfolio } from '../../composables/usePortfolio'
import { projectSlug } from '#shared/slug'

const route = useRoute()
const { data: content } = await usePortfolio()

const slugParam = computed(() => String(route.params.slug ?? ''))

const project = computed(
  () => content.value?.projects.find((p) => projectSlug(p) === slugParam.value) ?? null,
)

// A project URL is only known to be invalid once content has loaded; until then
// we must not 404, or every page would flash "not found" on first paint.
if (content.value && !project.value) {
  throw createError({ statusCode: 404, statusMessage: 'Project not found' })
}

usePageSeo(content, {
  path: `/projects/${slugParam.value}`,
  title: () => project.value?.title ?? 'Project',
  description: () => project.value?.description ?? 'A project by Mark James Espinosa.',
  image: () => project.value?.image,
})

useHead(() => ({
  script: project.value
    ? [{
        type: 'application/ld+json',
        innerHTML: JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'CreativeWork',
          name: project.value.title,
          description: project.value.description,
          image: [project.value.image, ...(project.value.gallery ?? [])].filter(Boolean),
          url: project.value.demo || undefined,
          codeRepository: project.value.github || undefined,
          keywords: project.value.tech.join(', '),
          creator: {
            '@type': 'Person',
            name: content.value?.personal.name,
          },
        }),
      }]
    : [],
}))
</script>

<template>
  <div v-if="content && project" class="shell py-14">
    <NuxtLink to="/projects" class="btn-ghost btn-sm -ml-2 mb-6">
      <AppIcon name="arrow" :size="15" class="rotate-180" />
      All projects
    </NuxtLink>

    <ProjectDetail :project="project" :skills="content.skills" />
  </div>
</template>
