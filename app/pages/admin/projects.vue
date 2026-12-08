<script setup lang="ts">
import type { FieldSchema } from '~/components/admin/FormField.vue'

definePageMeta({ layout: 'admin' })

const fields: FieldSchema[] = [
  { key: 'title', label: 'Title', type: 'text', required: true },
  { key: 'featured', label: 'Show on the homepage', type: 'toggle' },
  { key: 'description', label: 'Card description', type: 'textarea', required: true, help: 'Two or three sentences shown on the project card. Keep the long write-up below.' },
  { key: 'image', label: 'Cover image', type: 'image' },
  { key: 'tech', label: 'Technologies', type: 'tags', advanced: true, help: 'Comma separated. These become the filter options on the projects page.' },
  { key: 'demo', label: 'Live URL', type: 'url', advanced: true, placeholder: 'https://' },
  { key: 'github', label: 'Source URL', type: 'url', advanced: true, placeholder: 'https://github.com/' },
  {
    key: 'longDescription',
    label: 'Long description',
    type: 'paragraphs',
    advanced: true,
    help: 'Shown on the project page. Leave a blank line between paragraphs.',
  },
  {
    key: 'highlights',
    label: 'Highlights',
    type: 'lines',
    advanced: true,
    help: 'One point per line. Shown as a checklist on the project page.',
  },
  {
    key: 'gallery',
    label: 'Screenshots',
    type: 'gallery',
    advanced: true,
    help: 'Shown on the project page in this order. Add several at once or paste URLs.',
  },
  {
    key: 'slug',
    label: 'URL slug',
    type: 'text',
    advanced: true,
    placeholder: 'my-project',
    help: 'Optional. Defaults to the title. Changing it changes the project page URL.',
  },
]
</script>

<template>
  <CrudPanel
    collection="projects"
    title="Projects"
    description="Each project gets its own page with screenshots and a long write-up. Featured projects also appear on the homepage."
    :fields="fields"
    label-key="title"
    subtitle-key="description"
    image-key="image"
  />
</template>
