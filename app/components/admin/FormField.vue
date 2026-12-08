<script setup lang="ts">
import type { Project } from '#shared/types'

export interface FieldSchema {
  key: string
  label: string
  type:
    | 'text'
    | 'textarea'
    | 'url'
    | 'tags'
    | 'lines'
    | 'paragraphs'
    | 'image'
    | 'gallery'
    | 'project'
    | 'toggle'
    | 'number'
  help?: string
  required?: boolean
  placeholder?: string
  /** Hidden in Simple mode; only shown when the editor switches to Advanced. */
  advanced?: boolean
}

const props = defineProps<{
  field: FieldSchema
  modelValue: unknown
  /** Available projects, for the `project` field type. */
  projects?: Project[]
}>()
const emit = defineEmits<{ 'update:modelValue': [value: unknown] }>()

const id = `field-${props.field.key}`

// A blank option plus one per project, so the picker can be cleared.
const projectOptions = computed(() => [
  { value: '', label: '— Not linked —' },
  ...(props.projects ?? []).map((project) => ({ value: project.id, label: project.title })),
])

const projectId = computed({
  get: () => (props.modelValue as string) ?? '',
  set: (value: string) => emit('update:modelValue', value),
})

const text = computed({
  get: () => (props.modelValue as string) ?? '',
  set: (value: string) => emit('update:modelValue', value),
})

const flag = computed({
  get: () => Boolean(props.modelValue),
  set: (value: boolean) => emit('update:modelValue', value),
})

const number = computed({
  get: () => (props.modelValue as number) ?? 0,
  set: (value: string) => emit('update:modelValue', Number(value) || 0),
})

// Tags are stored as an array but edited as a comma-separated string.
const tags = computed({
  get: () => ((props.modelValue as string[]) ?? []).join(', '),
  set: (value: string) =>
    emit(
      'update:modelValue',
      value.split(',').map((t) => t.trim()).filter(Boolean),
    ),
})

// Bullets are stored as an array but edited one per line, where a line break
// is the intended separator so bullets can contain commas.
//
// The editor keeps its own raw text instead of round-tripping through the
// array on every keystroke. Parsing on each input would strip the blank line
// Enter just created, so pressing Enter would appear to do nothing.
function parseLines(value: string): string[] {
  return value.split('\n').map((line) => line.trim()).filter(Boolean)
}

// Defensive: this runs for every FormField instance, including plain text
// fields whose value is a string. Joining a non-array would throw on mount.
function formatLines(value: unknown): string {
  if (Array.isArray(value)) return value.join('\n')
  if (typeof value === 'string') return value
  return ''
}

// These two helpers back the `lines` and `paragraphs` editors only. The
// watchers below are guarded by field type: every FormField instance creates
// them, and an unguarded emit would write an array into plain text fields.
const rawLines = ref(formatLines(props.modelValue))

watch(
  () => props.modelValue,
  (value) => {
    if (props.field.type !== 'lines') return
    // Only adopt an external change (e.g. switching which record is being
    // edited). Comparing the parsed forms ignores the trailing blank line the
    // user is mid-way through typing.
    if (parseLines(formatLines(value)).join('\n') !== parseLines(rawLines.value).join('\n')) {
      rawLines.value = formatLines(value)
    }
  },
)

watch(rawLines, (value) => {
  if (props.field.type !== 'lines') return
  emit('update:modelValue', parseLines(value))
})

// Long-form copy is stored as an array of paragraphs but edited as running
// text with a blank line between paragraphs — the same reason `lines` keeps
// its own raw string: parsing on every keystroke would eat the newline.
function parseParagraphs(value: string): string[] {
  return value
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
}

function formatParagraphs(value: unknown): string {
  if (Array.isArray(value)) return value.join('\n\n')
  if (typeof value === 'string') return value
  return ''
}

const rawParagraphs = ref(formatParagraphs(props.modelValue))

watch(
  () => props.modelValue,
  (value) => {
    if (props.field.type !== 'paragraphs') return
    if (
      parseParagraphs(formatParagraphs(value)).join('\n\n') !==
      parseParagraphs(rawParagraphs.value).join('\n\n')
    ) {
      rawParagraphs.value = formatParagraphs(value)
    }
  },
)

watch(rawParagraphs, (value) => {
  if (props.field.type !== 'paragraphs') return
  emit('update:modelValue', parseParagraphs(value))
})
</script>

<template>
  <div>
    <label :for="id" class="field-label">
      {{ field.label }}
      <span v-if="field.required" class="text-accent">*</span>
    </label>

    <ImageField v-if="field.type === 'image'" :id="id" v-model="text" />

    <GalleryField v-else-if="field.type === 'gallery'" :id="id" :model-value="(modelValue as string[]) ?? []" @update:model-value="emit('update:modelValue', $event)" />

    <select
      v-else-if="field.type === 'project'"
      :id="id"
      v-model="projectId"
      class="field"
    >
      <option v-for="option in projectOptions" :key="option.value" :value="option.value">
        {{ option.label }}
      </option>
    </select>

    <label v-else-if="field.type === 'toggle'" class="flex cursor-pointer items-center gap-3">
      <input :id="id" v-model="flag" type="checkbox" class="peer sr-only" />
      <span
        class="relative h-6 w-11 rounded-full bg-line transition peer-checked:bg-accent
               after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full
               after:bg-ink after:transition peer-checked:after:translate-x-5"
      />
      <span class="text-sm text-content">{{ flag ? 'On' : 'Off' }}</span>
    </label>

    <textarea
      v-else-if="field.type === 'textarea'"
      :id="id"
      v-model="text"
      rows="4"
      class="field resize-y"
      :placeholder="field.placeholder"
      :required="field.required"
    />

    <input
      v-else-if="field.type === 'tags'"
      :id="id"
      v-model="tags"
      type="text"
      class="field"
      placeholder="Nuxt, TypeScript, Tailwind CSS"
    />

    <textarea
      v-else-if="field.type === 'lines'"
      :id="id"
      v-model="rawLines"
      rows="4"
      class="field resize-y"
      placeholder="One point per line"
    />

    <textarea
      v-else-if="field.type === 'paragraphs'"
      :id="id"
      v-model="rawParagraphs"
      rows="10"
      class="field resize-y"
      placeholder="Write the long description. Leave a blank line between paragraphs."
    />

    <input
      v-else-if="field.type === 'number'"
      :id="id"
      v-model="number"
      type="number"
      class="field"
    />

    <input
      v-else
      :id="id"
      v-model="text"
      :type="field.type === 'url' ? 'url' : 'text'"
      class="field"
      :placeholder="field.placeholder"
      :required="field.required"
    />

    <p v-if="field.help" class="mt-1.5 text-2xs text-content-muted">{{ field.help }}</p>
  </div>
</template>
