<script setup lang="ts">
import { reactive, shallowRef } from 'vue'
import type { InventoryRegisterDraft } from '~/types/inventory'

const emit = defineEmits<{
  save: [draft: InventoryRegisterDraft]
  cancel: []
}>()

const draft = reactive<InventoryRegisterDraft>({
  rack_id: '',
  position_u: 1,
  make_model: '',
  serial_number: '',
  ipmi_address: '',
  product_sku: '',
})

const error = shallowRef('')

function reset() {
  draft.rack_id = ''
  draft.position_u = 1
  draft.make_model = ''
  draft.serial_number = ''
  draft.ipmi_address = ''
  draft.product_sku = ''
  error.value = ''
}

function handleSave() {
  error.value = ''
  if (!draft.rack_id.trim()) { error.value = 'Rack ID is required'; return }
  if (!draft.make_model.trim()) { error.value = 'Make / Model is required'; return }
  if (!draft.product_sku.trim()) { error.value = 'Product SKU is required'; return }
  emit('save', { ...draft })
}

function handleCancel() {
  reset()
  emit('cancel')
}

defineExpose({ setError: (msg: string) => { error.value = msg } })
</script>

<template>
  <div class="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
    <UCard class="w-full max-w-md border border-default shadow-lg">
      <template #header>
        <h2 class="text-base font-semibold text-highlighted">Register new bare-metal</h2>
      </template>

      <div class="space-y-4">
        <label class="block text-sm text-default">
          Rack ID (UUID)
          <input
            v-model="draft.rack_id"
            placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
            class="mt-1 w-full px-3 py-2 border border-default rounded-md bg-background text-default text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </label>

        <label class="block text-sm text-default">
          Position U (1–60)
          <input
            v-model.number="draft.position_u"
            type="number"
            min="1"
            max="60"
            class="mt-1 w-full px-3 py-2 border border-default rounded-md bg-background text-default text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </label>

        <label class="block text-sm text-default">
          Make / Model
          <input
            v-model="draft.make_model"
            placeholder="e.g. Dell PowerEdge R640"
            class="mt-1 w-full px-3 py-2 border border-default rounded-md bg-background text-default text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </label>

        <label class="block text-sm text-default">
          Serial number <span class="text-dimmed">(optional)</span>
          <input
            v-model="draft.serial_number"
            class="mt-1 w-full px-3 py-2 border border-default rounded-md bg-background text-default text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </label>

        <label class="block text-sm text-default">
          IPMI address <span class="text-dimmed">(optional)</span>
          <input
            v-model="draft.ipmi_address"
            placeholder="e.g. 10.99.200.5"
            class="mt-1 w-full px-3 py-2 border border-default rounded-md bg-background text-default text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </label>

        <label class="block text-sm text-default">
          Product SKU <span class="text-dimmed">(must be hardware-class)</span>
          <input
            v-model="draft.product_sku"
            placeholder="e.g. hardware-basic-ssd"
            class="mt-1 w-full px-3 py-2 border border-default rounded-md bg-background text-default text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </label>

        <p v-if="error" class="text-sm text-red-600 dark:text-red-400">{{ error }}</p>
      </div>

      <template #footer>
        <div class="flex justify-end gap-2">
          <UButton variant="ghost" label="Cancel" @click="handleCancel" />
          <UButton color="primary" label="Register" @click="handleSave" />
        </div>
      </template>
    </UCard>
  </div>
</template>
