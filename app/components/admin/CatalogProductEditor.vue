<script setup lang="ts">
import { reactive, shallowRef, watch } from 'vue'
import type { ProductRow, ProductDraft } from '~/types/catalog'

const PRODUCT_KINDS = ['tier', 'addon', 'fee', 'metered', 'one-time', 'hardware-class'] as const

const props = defineProps<{
  initial: Partial<ProductRow> | null
  isNew: boolean
}>()

const emit = defineEmits<{
  save: [draft: ProductDraft]
  cancel: []
}>()

const draft = reactive<ProductDraft>({
  sku: '',
  kind: 'tier',
  display_name: '',
  description: null,
  monthly_cents: null,
  metered_unit: null,
  metered_rate_cents: null,
  active: true,
  sort_order: 0,
  metadata: {},
})

watch(
  () => props.initial,
  (val) => {
    if (!val) return
    draft.sku = val.sku ?? ''
    draft.kind = val.kind ?? 'tier'
    draft.display_name = val.display_name ?? ''
    draft.description = val.description ?? null
    draft.monthly_cents = val.monthly_cents ?? null
    draft.metered_unit = val.metered_unit ?? null
    draft.metered_rate_cents = val.metered_rate_cents ?? null
    draft.active = val.active ?? true
    draft.sort_order = val.sort_order ?? 0
    draft.metadata = val.metadata ? { ...val.metadata } : {}
  },
  { immediate: true },
)

const errorMsg = shallowRef('')

function handleSave() {
  if (!draft.display_name.trim()) {
    errorMsg.value = 'Display name is required.'
    return
  }
  if (props.isNew && !draft.sku.trim()) {
    errorMsg.value = 'SKU is required.'
    return
  }
  errorMsg.value = ''
  emit('save', { ...draft })
}
</script>

<template>
  <div class="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50" @click.self="emit('cancel')">
    <div class="bg-background border border-default rounded-2xl p-6 w-full max-w-lg space-y-4 shadow-xl">
      <h2 class="text-lg font-semibold text-highlighted">
        {{ isNew ? 'New product' : `Edit ${draft.sku}` }}
      </h2>

      <div class="grid grid-cols-2 gap-3">
        <label class="block text-xs text-muted col-span-1">
          SKU <span class="text-red-500">*</span>
          <input
            v-model="draft.sku"
            :disabled="!isNew"
            class="mt-1 w-full rounded-lg border border-default bg-default px-3 py-2 text-sm text-highlighted placeholder:text-dimmed focus:outline-none focus:ring-2 focus:ring-primary/40 disabled:opacity-50"
            placeholder="e.g. watch_basic"
          />
        </label>

        <label class="block text-xs text-muted col-span-1">
          Kind <span class="text-red-500">*</span>
          <select
            v-model="draft.kind"
            class="mt-1 w-full rounded-lg border border-default bg-default px-3 py-2 text-sm text-highlighted focus:outline-none focus:ring-2 focus:ring-primary/40"
          >
            <option v-for="k in PRODUCT_KINDS" :key="k" :value="k">{{ k }}</option>
          </select>
        </label>
      </div>

      <label class="block text-xs text-muted">
        Display name <span class="text-red-500">*</span>
        <input
          v-model="draft.display_name"
          class="mt-1 w-full rounded-lg border border-default bg-default px-3 py-2 text-sm text-highlighted placeholder:text-dimmed focus:outline-none focus:ring-2 focus:ring-primary/40"
          placeholder="e.g. Watch Basic"
        />
      </label>

      <label class="block text-xs text-muted">
        Description
        <textarea
          v-model="draft.description"
          rows="2"
          class="mt-1 w-full rounded-lg border border-default bg-default px-3 py-2 text-sm text-highlighted placeholder:text-dimmed focus:outline-none focus:ring-2 focus:ring-primary/40 resize-none"
          placeholder="Optional — shown to customers"
        />
      </label>

      <div class="grid grid-cols-2 gap-3">
        <label class="block text-xs text-muted">
          Monthly price (cents)
          <input
            v-model.number="draft.monthly_cents"
            type="number"
            min="0"
            class="mt-1 w-full rounded-lg border border-default bg-default px-3 py-2 text-sm text-highlighted focus:outline-none focus:ring-2 focus:ring-primary/40"
            placeholder="e.g. 499"
          />
        </label>

        <label class="block text-xs text-muted">
          Sort order
          <input
            v-model.number="draft.sort_order"
            type="number"
            class="mt-1 w-full rounded-lg border border-default bg-default px-3 py-2 text-sm text-highlighted focus:outline-none focus:ring-2 focus:ring-primary/40"
          />
        </label>
      </div>

      <div v-if="draft.kind === 'metered'" class="grid grid-cols-2 gap-3">
        <label class="block text-xs text-muted">
          Metered unit
          <input
            v-model="draft.metered_unit"
            class="mt-1 w-full rounded-lg border border-default bg-default px-3 py-2 text-sm text-highlighted focus:outline-none focus:ring-2 focus:ring-primary/40"
            placeholder="e.g. kWh"
          />
        </label>
        <label class="block text-xs text-muted">
          Metered rate (cents)
          <input
            v-model.number="draft.metered_rate_cents"
            type="number"
            min="0"
            class="mt-1 w-full rounded-lg border border-default bg-default px-3 py-2 text-sm text-highlighted focus:outline-none focus:ring-2 focus:ring-primary/40"
          />
        </label>
      </div>

      <label class="flex items-center gap-2 text-sm text-default cursor-pointer">
        <input v-model="draft.active" type="checkbox" class="rounded" />
        Active (visible in pricing and order flow)
      </label>

      <p v-if="errorMsg" class="text-xs text-red-600 dark:text-red-400">{{ errorMsg }}</p>

      <div class="flex justify-end gap-2 pt-2">
        <UButton color="neutral" variant="ghost" label="Cancel" @click="emit('cancel')" />
        <UButton
          color="primary"
          variant="solid"
          label="Save product"
          @click="handleSave"
        />
      </div>
    </div>
  </div>
</template>
