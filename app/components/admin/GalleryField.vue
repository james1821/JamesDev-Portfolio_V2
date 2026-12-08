<script setup lang="ts">
import { useUpload } from '../../composables/useUpload'

const props = defineProps<{ id: string; modelValue: string[] }>()
const emit = defineEmits<{ 'update:modelValue': [value: string[]] }>()

const { progress, uploading, error, uploadImage } = useUpload()
const picker = ref<HTMLInputElement | null>(null)
const urlDraft = ref('')

const images = computed(() => props.modelValue ?? [])

function commit(next: string[]) {
  emit('update:modelValue', next)
}

async function onPick(event: Event) {
  const input = event.target as HTMLInputElement
  const files = Array.from(input.files ?? [])
  // Reset first so picking the same file again still fires a change event.
  input.value = ''
  if (!files.length) return

  const uploaded: string[] = []
  for (const file of files) {
    try {
      uploaded.push(await uploadImage(file))
    } catch {
      // useUpload surfaces the reason via `error`; keep any that succeeded.
      break
    }
  }
  if (uploaded.length) commit([...images.value, ...uploaded])
}

function addFromUrl() {
  const url = urlDraft.value.trim()
  if (!url) return
  commit([...images.value, url])
  urlDraft.value = ''
}

function removeAt(index: number) {
  commit(images.value.filter((_, i) => i !== index))
}

function moveAt(index: number, direction: -1 | 1) {
  const target = index + direction
  if (target < 0 || target >= images.value.length) return
  const next = [...images.value]
  const [moved] = next.splice(index, 1)
  if (moved === undefined) return
  next.splice(target, 0, moved)
  commit(next)
}
</script>

<template>
  <div class="space-y-3">
    <ul v-if="images.length" class="grid grid-cols-2 gap-3 sm:grid-cols-3">
      <li
        v-for="(src, index) in images"
        :key="`${src}-${index}`"
        class="group relative overflow-hidden rounded-lg border border-line bg-raised"
      >
        <img :src="src" alt="" class="aspect-[16/9] w-full object-cover" />

        <div class="absolute inset-x-0 bottom-0 flex items-center justify-between gap-1 bg-ink/85 p-1.5">
          <span class="font-mono text-2xs text-content-muted">{{ index + 1 }}</span>
          <div class="flex items-center gap-0.5">
            <button
              type="button"
              class="rounded p-1 text-content hover:bg-raised hover:text-content-strong disabled:opacity-30"
              :disabled="index === 0"
              @click="moveAt(index, -1)"
            >
              <AppIcon name="up" :size="14" />
              <span class="sr-only">Move earlier</span>
            </button>
            <button
              type="button"
              class="rounded p-1 text-content hover:bg-raised hover:text-content-strong disabled:opacity-30"
              :disabled="index === images.length - 1"
              @click="moveAt(index, 1)"
            >
              <AppIcon name="down" :size="14" />
              <span class="sr-only">Move later</span>
            </button>
            <button
              type="button"
              class="rounded p-1 text-content hover:bg-danger/20 hover:text-danger"
              @click="removeAt(index)"
            >
              <AppIcon name="trash" :size="14" />
              <span class="sr-only">Remove</span>
            </button>
          </div>
        </div>
      </li>
    </ul>

    <div class="flex flex-wrap items-center gap-2">
      <button type="button" class="btn-secondary btn-sm" :disabled="uploading" @click="picker?.click()">
        <AppIcon name="image" :size="15" />
        {{ uploading ? `Uploading ${progress}%` : 'Upload screenshots' }}
      </button>
      <input
        :id="props.id"
        v-model="urlDraft"
        type="url"
        class="field flex-1 min-w-[12rem]"
        placeholder="…or paste an image URL"
        @keydown.enter.prevent="addFromUrl"
      />
      <button type="button" class="btn-ghost btn-sm" :disabled="!urlDraft.trim()" @click="addFromUrl">
        Add
      </button>
    </div>

    <input
      ref="picker"
      type="file"
      accept="image/jpeg,image/png,image/webp,image/gif"
      multiple
      class="sr-only"
      @change="onPick"
    />

    <div v-if="uploading" class="h-1 overflow-hidden rounded-full bg-line">
      <div class="h-full bg-accent transition-all" :style="{ width: `${progress}%` }" />
    </div>

    <p v-if="error" class="text-2xs text-danger">{{ error }}</p>
    <p v-else class="text-2xs text-content-muted">
      JPG, PNG, WebP or GIF, up to 5 MB each. Screenshots appear in this order on the project page.
    </p>
  </div>
</template>
