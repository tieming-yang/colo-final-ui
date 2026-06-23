<!-- frontend-vue/app/components/personas/popups/EntityCard.vue -->
<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { type PopupKind, ENTITY_FETCH_MAP, DEEP_LINK_MAP } from '~/types/personas'
import { useApiFetch } from '~/composables/useApiFetch'

const props = defineProps<{ kind: PopupKind; id: string }>()

type LoadStatus = 'loading' | 'loaded' | 'notfound' | 'forbidden' | 'error'

const entity = ref<Record<string, unknown> | null>(null)
const status = ref<LoadStatus>('loading')

const { apiFetch } = useApiFetch()

onMounted(async () => {
  try {
    const r = await apiFetch<Record<string, unknown>>(
      ENTITY_FETCH_MAP[props.kind](props.id),
    )
    entity.value = r
    status.value = 'loaded'
  } catch (e: any) {
    const code = e?.statusCode ?? e?.response?.status ?? e?.status
    if (code === 404)      status.value = 'notfound'
    else if (code === 403) status.value = 'forbidden'
    else                   status.value = 'error'
  }
})

function entityLabel(): string {
  const e = entity.value
  if (!e) return props.id
  return (
    (typeof e.title === 'string' && e.title) ||
    (typeof e.name === 'string' && e.name) ||
    (typeof e.display_name === 'string' && e.display_name) ||
    (typeof e.subject === 'string' && e.subject) ||
    props.id
  )
}
</script>

<template>
  <NuxtLink
    v-if="status === 'loaded'"
    :to="DEEP_LINK_MAP[kind](id)"
    class="block hover:opacity-90 transition no-underline"
  >
    <UiCard class="hover:border-primary/40 transition">
      <UiCardContent class="p-3">
        <div class="text-[10px] font-mono uppercase tracking-widest text-primary mb-1">
          {{ kind }}
        </div>
        <div class="text-sm text-card-foreground truncate">
          {{ entityLabel() }}
        </div>
        <!-- v-if status === 'loaded' guarantees entity is non-null; the
             type guard narrows entity.status for TypeScript. -->
        <div v-if="typeof entity?.status === 'string'"
             class="text-xs text-muted-foreground mt-1">
          {{ entity.status }}
        </div>
      </UiCardContent>
    </UiCard>
  </NuxtLink>
  <div
    v-else-if="status === 'loading'"
    class="text-xs text-muted-foreground italic px-1 py-2"
  >
    Loading {{ kind }}…
  </div>
  <div
    v-else
    class="text-xs text-muted-foreground italic px-1 py-2"
    :title="`Couldn't load ${kind} ${id}`"
  >
    Couldn't load {{ kind }}
  </div>
</template>
