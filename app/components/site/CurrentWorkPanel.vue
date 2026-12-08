<script setup lang="ts">
import type { CurrentWork, Project } from '#shared/types'
import { projectSlug } from '#shared/slug'

const props = defineProps<{ items: CurrentWork[]; projects?: Project[] }>()

/**
 * A linked project wins over a raw `link`: the card should open the project's
 * own page. Falls back to `item.link` when nothing is linked.
 */
function hrefFor(item: CurrentWork): string | null {
  if (item.projectId) {
    const project = props.projects?.find((p) => p.id === item.projectId)
    if (project) return `/projects/${projectSlug(project)}`
  }
  return item.link || null
}

function isInternal(item: CurrentWork): boolean {
  return Boolean(item.projectId && props.projects?.some((p) => p.id === item.projectId))
}
</script>

<template>
  <section v-if="items.length" class="shell py-14" aria-labelledby="current-work">
    <div class="mb-8 flex items-center gap-3">
      <span class="relative flex h-2.5 w-2.5" aria-hidden="true">
        <span class="absolute inline-flex h-full w-full animate-breathe rounded-full bg-accent" />
        <span class="relative inline-flex h-2.5 w-2.5 rounded-full bg-accent" />
      </span>
      <h2 id="current-work" class="section-heading">Currently working on</h2>
    </div>

    <div class="grid gap-5 sm:grid-cols-2">
      <article
        v-for="item in items"
        :key="item.id"
        class="surface-interactive group overflow-hidden"
      >
        <div class="aspect-[16/9] overflow-hidden border-b border-line bg-raised">
          <NuxtImg
            v-if="item.image"
            :src="item.image"
            :alt="item.title"
            width="640"
            height="360"
            sizes="100vw sm:50vw"
            loading="lazy"
            class="h-full w-full object-cover transition duration-500 ease-out group-hover:scale-[1.03]"
          />
        </div>
        <div class="p-5">
          <h3 class="font-medium text-content-strong">{{ item.title }}</h3>
          <p class="mt-2 whitespace-pre-line text-sm leading-relaxed text-content clamp-3">{{ item.description }}</p>

          <ul v-if="item.bullets?.length" class="mt-4 space-y-1.5 border-t border-line pt-4">
            <li
              v-for="bullet in item.bullets"
              :key="bullet"
              class="flex gap-2 text-sm leading-relaxed text-content"
            >
              <span class="mt-[0.45rem] h-1 w-1 shrink-0 rounded-full bg-accent" aria-hidden="true" />
              <span>{{ bullet }}</span>
            </li>
          </ul>

          <NuxtLink
            v-if="hrefFor(item) && isInternal(item)"
            :to="hrefFor(item)!"
            class="btn-secondary btn-sm mt-4"
          >
            <AppIcon name="arrow" :size="15" />
            View project
          </NuxtLink>
          <a
            v-else-if="hrefFor(item)"
            :href="hrefFor(item)!"
            target="_blank"
            rel="noopener"
            class="btn-secondary btn-sm mt-4"
          >
            <AppIcon name="external" :size="15" />
            View project
          </a>
        </div>
      </article>
    </div>
  </section>
</template>
