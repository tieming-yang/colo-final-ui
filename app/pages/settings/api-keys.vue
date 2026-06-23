<script setup lang="ts">
definePageMeta({ layout: 'v1-settings' })
import { computed, ref } from 'vue'

const ws = useSettingsWorkspace()
await ws.load()
const { systemKeys, setSystemKey, deleteSystemKey, isSensitiveCategory } = ws

type SystemKeyRow = (typeof systemKeys.value)[number]

// Group keys by category for the rendered list.
const groupedKeys = computed<{ category: string; keys: SystemKeyRow[] }[]>(() => {
  const buckets = new Map<string, SystemKeyRow[]>()
  for (const k of systemKeys.value) {
    const cat = String(k.category ?? 'other')
    if (!buckets.has(cat)) buckets.set(cat, [])
    buckets.get(cat)!.push(k)
  }
  return Array.from(buckets.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([category, keys]) => ({ category, keys }))
})

// Sensitive keys: hidden by default, "Reveal" button required to display value.
function isSensitive(row: SystemKeyRow): boolean {
  return isSensitiveCategory(row.category)
}

const reveal = ref<Record<string, boolean>>({})
function rowKey(row: SystemKeyRow): string {
  return `${row.category}::${row.key}`
}
function toggleReveal(row: SystemKeyRow) {
  const k = rowKey(row)
  reveal.value[k] = !reveal.value[k]
}

function renderValue(row: SystemKeyRow): string {
  const v = row.value
  const t = row.value_type ?? ''
  if (t === 'json') {
    try {
      return JSON.stringify(v, null, 2)
    } catch {
      return String(v ?? '')
    }
  }
  if (v === null || v === undefined) return ''
  return typeof v === 'string' ? v : String(v)
}

function displayValue(row: SystemKeyRow): string {
  if (isSensitive(row) && !reveal.value[rowKey(row)]) {
    const raw = renderValue(row)
    if (!raw) return ''
    return '•'.repeat(Math.min(raw.length, 24))
  }
  return renderValue(row)
}

// Edit / save flow — local edit buffer, commit via setSystemKey.
const editing = ref<Record<string, boolean>>({})
const draft = ref<Record<string, string>>({})
const saving = ref<Record<string, boolean>>({})
const revoking = ref<Record<string, boolean>>({})
const rowError = ref<Record<string, string>>({})

function startEdit(row: SystemKeyRow) {
  const k = rowKey(row)
  draft.value[k] = renderValue(row)
  editing.value[k] = true
  delete rowError.value[k]
}

function cancelEdit(row: SystemKeyRow) {
  const k = rowKey(row)
  editing.value[k] = false
  delete draft.value[k]
  delete rowError.value[k]
}

async function saveEdit(row: SystemKeyRow) {
  const k = rowKey(row)
  const next = draft.value[k] ?? ''
  let value: unknown = next
  if ((row.value_type ?? '') === 'json') {
    try {
      value = JSON.parse(next)
    } catch (e) {
      // Surface the parse error; do not silently send a string — the row's
      // value_type is `json`, so a string would lie about the stored shape.
      rowError.value[k] = `Invalid JSON: ${(e as Error).message}`
      return
    }
  }
  saving.value[k] = true
  delete rowError.value[k]
  try {
    await setSystemKey(String(row.category), String(row.key), value, row.value_type ?? 'string')
    editing.value[k] = false
    delete draft.value[k]
  } catch (e) {
    rowError.value[k] = `Save failed: ${(e as Error).message ?? 'unknown error'}`
  } finally {
    saving.value[k] = false
  }
}

async function revoke(row: SystemKeyRow) {
  const k = rowKey(row)
  if (!confirm(`Revoke ${row.category}.${row.key}? This cannot be undone.`)) return
  revoking.value[k] = true
  delete rowError.value[k]
  try {
    await deleteSystemKey(String(row.category), String(row.key))
  } catch (e) {
    rowError.value[k] = `Revoke failed: ${(e as Error).message ?? 'unknown error'}`
  } finally {
    revoking.value[k] = false
  }
}
</script>

<template>
  <div class="space-y-6">
    <UCard
      v-for="group in groupedKeys"
      :key="group.category"
      class="border border-default bg-elevated/80 shadow-sm"
    >
      <template #header>
        <div class="flex items-center justify-between gap-3">
          <div>
            <p class="text-xs uppercase tracking-[0.2em] text-muted">
              Category
            </p>
            <h2 class="mt-1 text-lg font-semibold text-highlighted">
              {{ group.category }}
            </h2>
          </div>
          <UBadge color="neutral" variant="soft">
            {{ group.keys.length }} key{{ group.keys.length === 1 ? '' : 's' }}
          </UBadge>
        </div>
      </template>

      <div class="space-y-4">
        <div
          v-for="row in group.keys"
          :key="rowKey(row)"
          class="flex flex-col gap-3 border-t border-default/60 pt-4 first:border-0 first:pt-0"
        >
          <div class="flex flex-col gap-2 xl:flex-row xl:items-start xl:justify-between">
            <div class="min-w-0">
              <p class="text-sm font-semibold text-highlighted">
                {{ row.key }}
              </p>
              <p
                v-if="!editing[rowKey(row)]"
                class="mt-1 whitespace-pre-wrap break-all font-mono text-xs leading-5 text-muted"
              >
                {{ displayValue(row) || '—' }}
              </p>
              <p class="mt-2 text-xs uppercase tracking-[0.18em] text-dimmed">
                Type · {{ row.value_type ?? 'string' }}
                <template v-if="row.updated_at">
                  · Updated {{ row.updated_at }}
                </template>
              </p>
              <!-- TODO Phase 2.x: lastValidated / expiresAt / owner / scope when backend ships per-key metadata -->
            </div>

            <div class="flex flex-wrap gap-2">
              <UButton
                v-if="isSensitive(row) && !editing[rowKey(row)]"
                color="neutral"
                :icon="reveal[rowKey(row)] ? 'i-lucide-eye-off' : 'i-lucide-eye'"
                :label="reveal[rowKey(row)] ? 'Hide' : 'Reveal'"
                size="sm"
                variant="ghost"
                @click="toggleReveal(row)"
              />
              <UButton
                v-if="!editing[rowKey(row)]"
                color="primary"
                icon="i-lucide-pencil"
                label="Edit"
                size="sm"
                variant="soft"
                @click="startEdit(row)"
              />
              <UButton
                v-if="!editing[rowKey(row)]"
                color="error"
                icon="i-lucide-trash-2"
                label="Revoke"
                :loading="revoking[rowKey(row)]"
                size="sm"
                variant="ghost"
                @click="revoke(row)"
              />
            </div>
          </div>

          <div v-if="editing[rowKey(row)]" class="flex flex-col gap-2">
            <textarea
              v-model="draft[rowKey(row)]"
              rows="3"
              class="w-full rounded-2xl border border-default bg-default/90 p-3 font-mono text-xs text-default outline-none transition focus:border-primary/40"
            />
            <div class="flex flex-wrap gap-2">
              <UButton
                color="primary"
                icon="i-lucide-save"
                label="Save"
                :loading="saving[rowKey(row)]"
                size="sm"
                variant="soft"
                @click="saveEdit(row)"
              />
              <UButton
                color="neutral"
                icon="i-lucide-x"
                :disabled="saving[rowKey(row)]"
                label="Cancel"
                size="sm"
                variant="ghost"
                @click="cancelEdit(row)"
              />
            </div>
          </div>

          <p
            v-if="rowError[rowKey(row)]"
            class="break-words text-xs leading-5 text-error"
          >
            {{ rowError[rowKey(row)] }}
          </p>
        </div>
      </div>
    </UCard>

    <UCard v-if="!groupedKeys.length" class="border border-default bg-elevated/80 shadow-sm">
      <p class="text-sm text-muted">
        No system keys configured.
      </p>
    </UCard>
  </div>
</template>
