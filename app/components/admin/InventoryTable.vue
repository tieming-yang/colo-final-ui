<script setup lang="ts">
import type { InventoryRow } from '~/types/inventory'
import { STATUS_OPTIONS } from '~/types/inventory'
import { computed } from 'vue'

const props = defineProps<{
  rows: InventoryRow[]
  loading: boolean
}>()

const emit = defineEmits<{
  patchStatus: [row: InventoryRow, status: string]
  remove: [row: InventoryRow]
}>()

const available = computed(() =>
  props.rows.filter(r => r.customer_id === null && r.status === 'in_service'),
)
const rented = computed(() =>
  props.rows.filter(r => r.customer_id !== null),
)
const otherStatus = computed(() =>
  props.rows.filter(r => r.status !== 'in_service' && r.customer_id === null),
)

function statusClass(status: string): string {
  if (status === 'in_service') return 'text-green-600 dark:text-green-400'
  if (status === 'maintenance') return 'text-yellow-600 dark:text-yellow-400'
  if (status === 'rma' || status === 'decommissioned') return 'text-red-600 dark:text-red-400'
  return 'text-muted'
}

function fmtDate(iso: string | null): string {
  if (!iso) return 'never'
  return new Date(iso).toLocaleDateString()
}
</script>

<template>
  <div class="space-y-4">
    <!-- Summary cards -->
    <div class="grid grid-cols-3 gap-4">
      <UCard class="border border-default bg-elevated/80 shadow-sm">
        <div class="text-xs uppercase tracking-[0.18em] text-dimmed font-medium mb-1">Available</div>
        <div class="text-2xl font-bold text-highlighted">{{ available.length }}</div>
      </UCard>
      <UCard class="border border-default bg-elevated/80 shadow-sm">
        <div class="text-xs uppercase tracking-[0.18em] text-dimmed font-medium mb-1">Rented</div>
        <div class="text-2xl font-bold text-highlighted">{{ rented.length }}</div>
      </UCard>
      <UCard class="border border-default bg-elevated/80 shadow-sm">
        <div class="text-xs uppercase tracking-[0.18em] text-dimmed font-medium mb-1">Maintenance / RMA / Other</div>
        <div class="text-2xl font-bold text-highlighted">{{ otherStatus.length }}</div>
      </UCard>
    </div>

    <!-- Table -->
    <UCard class="border border-default bg-elevated/80 shadow-sm overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b border-default">
              <th class="px-4 py-3 text-left text-xs uppercase tracking-[0.18em] text-dimmed font-medium">Make / Model</th>
              <th class="px-4 py-3 text-left text-xs uppercase tracking-[0.18em] text-dimmed font-medium">Class (SKU)</th>
              <th class="px-4 py-3 text-left text-xs uppercase tracking-[0.18em] text-dimmed font-medium">Status</th>
              <th class="px-4 py-3 text-left text-xs uppercase tracking-[0.18em] text-dimmed font-medium">Rented to</th>
              <th class="px-4 py-3 text-left text-xs uppercase tracking-[0.18em] text-dimmed font-medium">IPMI</th>
              <th class="px-4 py-3 text-left text-xs uppercase tracking-[0.18em] text-dimmed font-medium">Last poll</th>
              <th class="px-4 py-3 text-right text-xs uppercase tracking-[0.18em] text-dimmed font-medium"></th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td colspan="7" class="px-4 py-8 text-center text-muted">Loading…</td>
            </tr>
            <tr v-else-if="!rows.length">
              <td colspan="7" class="px-4 py-8 text-center text-muted">No bare-metal servers registered.</td>
            </tr>
            <tr v-for="row in rows" v-else :key="row.id" class="border-t border-default hover:bg-elevated/60 transition-colors">
              <td class="px-4 py-2 font-medium">{{ row.make_model }}</td>
              <td class="px-4 py-2 font-mono text-xs text-muted">{{ row.product_sku ?? '—' }}</td>
              <td class="px-4 py-2">
                <span :class="statusClass(row.status)" class="font-medium">{{ row.status }}</span>
              </td>
              <td class="px-4 py-2 font-mono text-xs text-muted">{{ row.customer_id ? row.customer_id.slice(0, 8) + '…' : '—' }}</td>
              <td class="px-4 py-2 font-mono text-xs text-muted">{{ row.ipmi_address ?? '—' }}</td>
              <td class="px-4 py-2 text-xs text-muted">{{ fmtDate(row.polled_at) }}</td>
              <td class="px-4 py-2 text-right">
                <div class="flex items-center justify-end gap-2">
                  <select
                    :value="row.status"
                    class="text-xs px-2 py-1 border border-default rounded bg-background text-default"
                    @change="(e) => emit('patchStatus', row, (e.target as HTMLSelectElement).value)"
                  >
                    <option v-for="s in STATUS_OPTIONS" :key="s" :value="s">{{ s }}</option>
                  </select>
                  <UButton
                    color="error"
                    variant="ghost"
                    size="xs"
                    icon="i-lucide-trash-2"
                    :disabled="!!row.customer_id"
                    :title="row.customer_id ? 'Cancel rental first' : 'Delete BM'"
                    @click="emit('remove', row)"
                  />
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </UCard>
  </div>
</template>
