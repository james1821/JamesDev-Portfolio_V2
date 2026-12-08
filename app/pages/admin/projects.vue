<script setup lang="ts">
import type { FieldSchema } from '~/components/admin/FormField.vue'

definePageMeta({ layout: 'admin' })

const fields: FieldSchema[] = [
  { key: 'title', label: 'Title', type: 'text', required: true },
  { key: 'featured', label: 'Show on the homepage', type: 'toggle' },
  { key: 'description', label: 'Card description', type: 'textarea', required: true, help: 'Two or three sentences shown on the project card. Keep the long write-up below.' },
  { key: 'image', label: 'Cover image', type: 'image' },
  { key: 'tech', label: 'Technologies', type: 'tags', help: 'Comma separated. These become the filter options on the projects page.' },
  {
    key: 'demo',
    label: 'Live site URL',
    type: 'url',
    placeholder: 'https://',
    help: 'Where the project is running. Leave blank if there is no public site.',
  },
  {
    key: 'github',
    label: 'Source code URL',
    type: 'url',
    placeholder: 'https://github.com/you/repo',
    help: 'The public repository. Leave blank if the code is private.',
  },
  {
    key: 'longDescription',
    label: 'Long description',
    type: 'paragraphs',
    help: 'Shown on the project page. Leave a blank line between paragraphs.',
  },
  {
    key: 'highlights',
    label: 'Highlights',
    type: 'lines',
    help: 'One point per line. Shown as a checklist on the project page.',
  },
  {
    key: 'gallery',
    label: 'Screenshots',
    type: 'gallery',
    help: 'Shown on the project page in this order. Add several at once or paste URLs.',
  },
  {
    key: 'slug',
    label: 'URL slug',
    type: 'text',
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
