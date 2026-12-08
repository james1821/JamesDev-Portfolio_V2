<script setup lang="ts">
import { usePortfolio } from './composables/usePortfolio'

const { data: content } = await usePortfolio()

const siteUrl = (useRuntimeConfig().public.siteUrl as string | undefined)?.replace(/\/+$/, '') ?? ''
const defaultOgImage = `${siteUrl}/og-default.png`
const siteName = computed(() => (content.value?.personal.name ?? '').replace(/\s+/g, ' ').trim())

useSeoMeta({
  titleTemplate: (title) =>
    title ? `${title} · ${siteName.value}` : (siteName.value || 'Portfolio'),
  description: () => content.value?.personal.summary?.replace(/\s+/g, ' ').trim(),
  ogSiteName: siteName,
  ogType: 'website',
  ogImage: defaultOgImage,
  twitterCard: 'summary_large_image',
  twitterImage: defaultOgImage,
})

// Structured data helps recruiters' tooling and search engines read the page.
useHead(() => ({
  script: content.value
    ? [{
        type: 'application/ld+json',
        innerHTML: JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'Person',
          name: content.value.personal.name,
          jobTitle: content.value.personal.title,
          email: `mailto:${content.value.personal.email}`,
          url: siteUrl,
          sameAs: [content.value.personal.github, content.value.personal.linkedin].filter(Boolean),
          knowsAbout: content.value.skills.map((s) => s.name),
        }),
      }]
    : [],
}))
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
