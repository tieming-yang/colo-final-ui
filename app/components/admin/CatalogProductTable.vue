<script setup lang="ts">
import type { ProductRow } from '~/types/catalog'
import { usePricing } from '~/composables/usePricing'

defineProps<{
  products: ProductRow[]
}>()

const emit = defineEmits<{
  edit: [product: ProductRow]
  toggleActive: [product: ProductRow]
}>()

const { formatPrice } = usePricing()
</script>

<template>
  <UCard class="border border-default bg-elevated/80 shadow-sm overflow-hidden">
    <div class="overflow-x-auto">
      <table class="w-full text-sm">
        <thead>
          <tr class="border-b border-default">
            <th class="px-4 py-3 text-left text-xs uppercase tracking-[0.18em] text-dimmed font-medium">SKU</th>
            <th class="px-4 py-3 text-left text-xs uppercase tracking-[0.18em] text-dimmed font-medium">Kind</th>
            <th class="px-4 py-3 text-left text-xs uppercase tracking-[0.18em] text-dimmed font-medium">Name</th>
            <th class="px-4 py-3 text-right text-xs uppercase tracking-[0.18em] text-dimmed font-medium">Monthly</th>
            <th class="px-4 py-3 text-center text-xs uppercase tracking-[0.18em] text-dimmed font-medium">Active</th>
            <th class="px-4 py-3 text-right text-xs uppercase tracking-[0.18em] text-dimmed font-medium">Sort</th>
            <th class="px-4 py-3 text-right"></th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="product in products"
            :key="product.sku"
            class="border-b border-default last:border-0 hover:bg-default/40 transition-colors"
          >
            <td class="px-4 py-3 font-mono text-xs text-highlighted">{{ product.sku }}</td>
            <td class="px-4 py-3">
              <span
                class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium"
                :class="product.kind === 'hardware-class'
                  ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300'
                  : 'bg-secondary/60 text-secondary-foreground'"
              >
                {{ product.kind }}
              </span>
            </td>
            <td class="px-4 py-3 text-default">{{ product.display_name }}</td>
            <td class="px-4 py-3 text-right text-muted tabular-nums">{{ formatPrice(product.monthly_cents ?? null) }}</td>
            <td class="px-4 py-3 text-center">
              <span
                class="inline-flex items-center gap-1 text-xs font-medium"
                :class="product.active ? 'text-green-600 dark:text-green-400' : 'text-muted'"
              >
                <span class="size-1.5 rounded-full inline-block" :class="product.active ? 'bg-green-500' : 'bg-muted-foreground/40'" />
                {{ product.active ? 'Yes' : 'No' }}
              </span>
            </td>
            <td class="px-4 py-3 text-right text-muted tabular-nums">{{ product.sort_order }}</td>
            <td class="px-4 py-3 text-right">
              <div class="flex items-center justify-end gap-2">
                <UButton
                  color="neutral"
                  size="xs"
                  variant="ghost"
                  label="Edit"
                  @click="emit('edit', product)"
                />
                <UButton
                  color="neutral"
                  size="xs"
                  variant="ghost"
                  :label="product.active ? 'Disable' : 'Enable'"
                  @click="emit('toggleActive', product)"
                />
              </div>
            </td>
          </tr>
          <tr v-if="products.length === 0">
            <td colspan="7" class="px-4 py-10 text-center text-muted text-sm">
              No products found.
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </UCard>
</template>
