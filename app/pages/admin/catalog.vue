<!--
  AI-extended page (not authored by designer).
  Generated to match conventions in docs/design/colo-agent-flow-main/app/
  (visible on the vue-prototype branch).
  Designer-authored replacement welcome — see brief at
  docs/design/briefs/admin-catalog.md on the vue-prototype branch.
-->
<script setup lang="ts">
import { shallowRef, computed } from 'vue'
import type { ProductRow, ProductDraft } from '~/types/catalog'
import { useApiFetch } from '~/composables/useApiFetch'

definePageMeta({ layout: 'v1-admin' })

const { apiFetch } = useApiFetch()
const { workspace, load: loadWorkspace, loadProducts } = useStaffWorkspace()
await loadWorkspace()

const products = computed(() => workspace.value.products as ProductRow[])

// Editor state
const showEditor = shallowRef(false)
const editingProduct = shallowRef<Partial<ProductRow> | null>(null)
const isNew = shallowRef(false)
const saveError = shallowRef('')
const actionError = shallowRef('')

function openCreate() {
  editingProduct.value = null
  isNew.value = true
  saveError.value = ''
  showEditor.value = true
}

function openEdit(product: ProductRow) {
  editingProduct.value = product
  isNew.value = false
  saveError.value = ''
  showEditor.value = true
}

function closeEditor() {
  showEditor.value = false
}

async function handleSave(draft: ProductDraft) {
  saveError.value = ''
  try {
    if (isNew.value) {
      await apiFetch('/api/admin/products', { method: 'POST', body: draft })
    } else {
      await apiFetch(`/api/admin/products/${draft.sku}`, { method: 'PATCH', body: draft })
    }
    await loadProducts()
    showEditor.value = false
  } catch (e: unknown) {
    const err = e as { data?: { detail?: string }; message?: string }
    saveError.value = err?.data?.detail ?? err?.message ?? 'Save failed'
  }
}

async function handleToggleActive(product: ProductRow) {
  actionError.value = ''
  try {
    await apiFetch(`/api/admin/products/${product.sku}`, {
      method: 'PATCH',
      body: { active: !product.active },
    })
    await loadProducts()
  } catch (e: unknown) {
    const err = e as { data?: { detail?: string }; message?: string }
    actionError.value = err?.data?.detail ?? err?.message ?? 'Toggle failed'
  }
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-xl font-semibold text-highlighted">Product Catalog</h1>
        <p class="mt-1 text-sm text-muted">Manage SKUs, pricing, and availability.</p>
      </div>
      <UButton
        color="primary"
        icon="i-lucide-plus"
        label="New product"
        @click="openCreate"
      />
    </div>

    <p v-if="actionError" class="text-sm text-red-600 dark:text-red-400 mb-2">{{ actionError }}</p>

    <AdminCatalogProductTable
      :products="products"
      @edit="openEdit"
      @toggle-active="handleToggleActive"
    />

    <AdminCatalogProductEditor
      v-if="showEditor"
      :initial="editingProduct"
      :is-new="isNew"
      @save="handleSave"
      @cancel="closeEditor"
    />

    <!-- surface save errors that originate from parent (post-emit) -->
    <p v-if="saveError" class="text-sm text-red-600 dark:text-red-400">{{ saveError }}</p>
  </div>
</template>
