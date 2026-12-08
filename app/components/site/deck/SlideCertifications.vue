<script setup lang="ts">
import type { Certification } from '#shared/types'

defineProps<{ certifications: Certification[] }>()
</script>

<template>
  <SlideFrame
    eyebrow="Credentials"
    title="Certifications"
    intro="Each one links to the credential issued by the provider."
  >
    <div class="grid gap-4 md:grid-cols-2">
      <article
        v-for="cert in certifications"
        :key="cert.id"
        class="surface flex flex-col p-5"
      >
        <div class="flex items-start gap-3">
          <CompanyMark :name="cert.issuer" :logo="cert.issuerLogo" :size="36" />
          <div class="min-w-0 flex-1">
            <h3 class="font-medium text-content-strong">{{ cert.title }}</h3>
            <p class="mt-0.5 text-sm text-content">{{ cert.issuer }} · {{ cert.date }}</p>
          </div>
        </div>

        <p v-if="cert.description" class="mt-3 flex-1 text-sm leading-relaxed text-content">
          {{ cert.description }}
        </p>

        <a
          v-if="cert.link"
          :href="cert.link"
          target="_blank"
          rel="noopener"
          class="btn-secondary btn-sm mt-4 self-start"
        >
          <AppIcon name="external" :size="15" />
          View credential
        </a>
      </article>
    </div>
  </SlideFrame>
</template>
