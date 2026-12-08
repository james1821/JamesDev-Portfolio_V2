<script setup lang="ts">
import type { FieldSchema } from '~/components/admin/FormField.vue'
import type { PortfolioContent } from '#shared/types'

definePageMeta({ layout: 'admin' })

// The public content endpoint is already cached and public, so the dashboard can
// reuse it to populate the project picker without a second Firestore read.
const { data: content } = await useFetch<PortfolioContent>('/api/content', {
  key: 'admin-projects-for-current-work',
})
const projects = computed(() => content.value?.projects ?? [])

const fields: FieldSchema[] = [
  {
    key: 'projectId',
    label: 'Link an existing project',
    type: 'project',
    help: 'Picking a project fills in the title, description, image and link below, and points the card at that project page.',
  },
  { key: 'title', label: 'Title', type: 'text', required: true },
  { key: 'active', label: 'Show on the homepage', type: 'toggle' },
  { key: 'description', label: 'Short description', type: 'textarea', required: true, help: 'One or two sentences. Long text is clamped to three lines on the card.' },
  {
    key: 'bubbleLine',
    label: 'Speech bubble line',
    type: 'textarea',
    help: 'What you would say about this out loud on the homepage. Falls back to the first sentence of the description.',
  },
  { key: 'image', label: 'Image or GIF', type: 'image', help: 'An animated GIF works here and often reads better than a static screenshot.' },
  { key: 'bullets', label: 'What you are working on', type: 'lines', help: 'One point per line. Each becomes a bullet on the card.' },
  { key: 'link', label: 'Project link', type: 'url', placeholder: 'https://', help: 'Used only when no project is linked above.' },
]
</script>

<template>
  <CrudPanel
    collection="currentWork"
    title="Currently working on"
    description="Up to two active items render on the homepage, directly under the hero. Link one to an existing project to share its page."
    :fields="fields"
    :projects="projects"
    :fill-from-project="['title', 'description', 'image']"
    label-key="title"
    subtitle-key="description"
    image-key="image"
    :max="4"
  />
</template>
