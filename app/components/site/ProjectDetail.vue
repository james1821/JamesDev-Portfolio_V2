<script setup lang="ts">
import type { Project, Skill } from '#shared/types'
import { findTechIcon } from '../../utils/techIcon'
import { externalUrl } from '#shared/link'

const props = defineProps<{ project: Project; skills?: Skill[] }>()

// A URL typed without a scheme would otherwise resolve against this site.
const demoHref = computed(() => externalUrl(props.project.demo))
const sourceHref = computed(() => externalUrl(props.project.github))
</script>

<template>
  <div>
    <header class="max-w-prose">
      <h1 class="text-title font-semibold">{{ project.title }}</h1>
      <p class="lede mt-4">{{ project.description }}</p>
    </header>

    <div v-if="demoHref || sourceHref" class="mt-6 flex flex-wrap gap-2">
      <a
        v-if="demoHref"
        :href="demoHref"
        target="_blank"
        rel="noopener"
        class="btn-primary btn-sm"
      >
        <AppIcon name="external" :size="15" />
        Live site
      </a>
      <a
        v-if="sourceHref"
        :href="sourceHref"
        target="_blank"
        rel="noopener"
        class="btn-secondary btn-sm"
      >
        <AppIcon name="github" :size="15" />
        Source code
      </a>
    </div>

    <ul v-if="project.tech?.length" class="mt-5 flex flex-wrap gap-1.5" aria-label="Technologies used">
      <li v-for="tech in project.tech" :key="tech" class="chip">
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

    <div v-if="project.image" class="mt-10 overflow-hidden rounded-card border border-line bg-raised">
      <NuxtImg
        :src="project.image"
        :alt="`${project.title} cover`"
        width="1280"
        height="720"
        sizes="100vw lg:1152px"
        preload
        loading="eager"
        fetchpriority="high"
        class="h-auto w-full object-cover"
      />
    </div>

    <div class="mt-12 grid gap-12 lg:grid-cols-[1fr_18rem] lg:items-start">
      <div class="min-w-0">
        <section v-if="project.longDescription?.length" aria-labelledby="about-project">
          <h2 id="about-project" class="section-heading">About this project</h2>
          <div class="mt-4 space-y-4">
            <p v-for="(paragraph, index) in project.longDescription" :key="index" class="lede">
              {{ paragraph }}
            </p>
          </div>
        </section>

        <p v-else class="lede">
          A longer write-up for this project is on its way. In the meantime, the links above go
          straight to it.
        </p>

        <section v-if="project.gallery?.length" class="mt-12" aria-labelledby="screenshots">
          <h2 id="screenshots" class="section-heading">Screenshots</h2>
          <div class="mt-5 space-y-5">
            <figure
              v-for="(shot, index) in project.gallery"
              :key="`${shot}-${index}`"
              class="overflow-hidden rounded-card border border-line bg-raised"
            >
              <NuxtImg
                :src="shot"
                :alt="`${project.title} screenshot ${index + 1}`"
                width="1280"
                height="720"
                sizes="100vw lg:768px"
                loading="lazy"
                class="h-auto w-full object-cover"
              />
            </figure>
          </div>
        </section>
      </div>

      <aside class="space-y-6">
        <section v-if="project.highlights?.length" class="surface p-5" aria-labelledby="highlights">
          <h2 id="highlights" class="text-sm font-medium text-content-strong">What it does</h2>
          <ul class="mt-3 space-y-2">
            <li
              v-for="point in project.highlights"
              :key="point"
              class="flex gap-2 text-sm leading-relaxed text-content"
            >
              <span class="mt-[0.45rem] h-1 w-1 shrink-0 rounded-full bg-accent" aria-hidden="true" />
              <span>{{ point }}</span>
            </li>
          </ul>
        </section>

        <section class="surface p-5">
          <h2 class="text-sm font-medium text-content-strong">Details</h2>
          <dl class="mt-3 space-y-2 text-sm">
            <div v-if="project.tech?.length">
              <dt class="text-2xs text-content-muted">Stack</dt>
              <dd class="text-content">{{ project.tech.join(', ') }}</dd>
            </div>
            <div v-if="project.demo">
              <dt class="text-2xs text-content-muted">Live</dt>
              <dd>
                <a :href="project.demo" target="_blank" rel="noopener" class="text-accent-soft underline">
                  Visit site
                </a>
              </dd>
            </div>
            <div v-if="project.github">
              <dt class="text-2xs text-content-muted">Source</dt>
              <dd>
                <a :href="project.github" target="_blank" rel="noopener" class="text-accent-soft underline">
                  View repository
                </a>
              </dd>
            </div>
          </dl>
        </section>
      </aside>
    </div>
  </div>
</template>
