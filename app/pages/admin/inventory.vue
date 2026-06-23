<!--
  AI-extended page (not authored by designer).
  Generated to match conventions in docs/design/colo-agent-flow-main/app/
  (visible on the vue-prototype branch).
  Designer-authored replacement welcome — see brief at
  docs/design/briefs/admin-bm-inventory.md on the vue-prototype branch.
-->
<script setup lang="ts">
import { computed, shallowRef, useTemplateRef } from 'vue'
import type { InventoryRow, InventoryRegisterDraft } from '~/types/inventory'
import { useApiFetch } from '~/composables/useApiFetch'

definePageMeta({ layout: 'v1-admin' })

const { apiFetch } = useApiFetch()
const { workspace, load: loadWorkspace, loadInventory } = useStaffWorkspace()
await loadWorkspace()

const rows = computed(() => workspace.value.inventory as InventoryRow[])
const loading = shallowRef(false)
const actionError = shallowRef('')

const showRegister = shallowRef(false)
const modalRef = useTemplateRef<{ setError: (msg: string) => void }>('modal')

function openRegister() {
  showRegister.value = true
}

function closeRegister() {
  showRegister.value = false
}

async function handleSave(draft: InventoryRegisterDraft) {
  try {
    await apiFetch('/api/admin/inventory', { method: 'POST', body: draft })
    showRegister.value = false
    loading.value = true
    await loadInventory()
  } catch (e: unknown) {
    const err = e as { data?: { detail?: string }; message?: string }
    modalRef.value?.setError(err?.data?.detail ?? err?.message ?? 'Register failed')
  } finally {
    loading.value = false
  }
}

async function handlePatchStatus(row: InventoryRow, status: string) {
  actionError.value = ''
  try {
    await apiFetch(`/api/admin/inventory/${row.id}`, { method: 'PATCH', body: { status } })
    await loadInventory()
  } catch (e: unknown) {
    const err = e as { data?: { detail?: string }; message?: string }
    actionError.value = err?.data?.detail ?? err?.message ?? 'Status change failed'
  }
}

async function handleRemove(row: InventoryRow) {
  if (!confirm(`Remove "${row.make_model}" (${row.id.slice(0, 8)}…)?`)) return
  actionError.value = ''
  try {
    await apiFetch(`/api/admin/inventory/${row.id}`, { method: 'DELETE' })
    await loadInventory()
  } catch (e: unknown) {
    const err = e as { data?: { detail?: string }; message?: string }
    actionError.value = err?.data?.detail ?? 'Delete failed — cancel the rental first if this BM is rented.'
  }
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-xl font-semibold text-highlighted">Bare-Metal Inventory</h1>
        <p class="mt-1 text-sm text-muted">Register, classify, and manage rentable servers.</p>
      </div>
      <UButton
        color="primary"
        icon="i-lucide-plus"
        label="Register new BM"
        @click="openRegister"
      />
    </div>

    <p v-if="actionError" class="text-sm text-red-600 dark:text-red-400 mb-2">{{ actionError }}</p>

    <AdminInventoryTable
      :rows="rows"
      :loading="loading"
      @patch-status="handlePatchStatus"
      @remove="handleRemove"
    />

    <AdminInventoryRegisterModal
      v-if="showRegister"
      ref="modal"
      @save="handleSave"
      @cancel="closeRegister"
    />
  </div>
</template>
