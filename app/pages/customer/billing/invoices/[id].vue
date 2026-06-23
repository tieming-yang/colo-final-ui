<script setup lang="ts">
definePageMeta({ layout: 'v1-customer' })
import { computed, ref } from 'vue'
import { useApiFetch } from '~/composables/useApiFetch'

const { apiFetch } = useApiFetch()

// Real backend Invoice shape per modules/customer/billing/api/billing.py:_to_dict.
// Composable types invoices loosely with [k: string]: unknown — locally-known fields
// documented here.
interface RealInvoice {
  id:           string
  customer_id?: string
  amount_cents: number
  currency?:    string
  description?: string | null
  status:       string
  issued_at?:   string | null
  due_at?:      string | null
  paid_at?:     string | null
}

const route = useRoute()
const ws = useCustomerWorkspace()
await ws.load()
const { getInvoiceById, formatCurrency } = ws

const invoiceId = computed(() => {
  const value = route.params.id
  return Array.isArray(value) ? value[0] ?? '' : value ?? ''
})

const invoice = computed<RealInvoice | null>(() =>
  getInvoiceById(invoiceId.value) as RealInvoice | null
)

if (!invoice.value) {
  throw createError({
    statusCode:    404,
    statusMessage: 'Invoice not found',
  })
}

const isPayable = computed(() => {
  if (!invoice.value) return false
  return !['paid', 'void', 'uncollectible'].includes(invoice.value.status)
})

const paying = ref(false)
const payError = ref<string | null>(null)

async function payInvoice() {
  if (!invoice.value) return
  paying.value = true
  payError.value = null
  try {
    const r = await apiFetch<{ checkout_url: string }>(
      `/api/invoices/${invoice.value.id}/pay`,
      { method: 'POST' }
    )
    if (r?.checkout_url) {
      window.location.href = r.checkout_url
    }
  } catch (e: any) {
    payError.value = e?.data?.detail ?? e?.message ?? 'Failed to start checkout.'
  } finally {
    paying.value = false
  }
}
</script>

<template>
  <div
    v-if="invoice"
    class="space-y-6"
  >
    <UCard>
      <template #header>
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p class="text-xl font-semibold text-highlighted">
              {{ invoice.id }}
            </p>
            <p
              v-if="invoice.description"
              class="mt-1 text-sm text-muted"
            >
              {{ invoice.description }}
            </p>
          </div>
          <div class="text-right">
            <p class="text-xl font-semibold text-highlighted">
              {{ formatCurrency(invoice.amount_cents) }}
            </p>
            <UBadge
              color="neutral"
              variant="soft"
            >
              {{ invoice.status }}
            </UBadge>
          </div>
        </div>
      </template>

      <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <div class="rounded-2xl border border-default bg-muted/35 p-4">
          <p class="text-xs uppercase tracking-[0.2em] text-muted">
            Issued
          </p>
          <p class="mt-2 text-sm font-semibold text-highlighted">
            {{ invoice.issued_at ?? '—' }}
          </p>
        </div>
        <div class="rounded-2xl border border-default bg-muted/35 p-4">
          <p class="text-xs uppercase tracking-[0.2em] text-muted">
            Due
          </p>
          <p class="mt-2 text-sm font-semibold text-highlighted">
            {{ invoice.due_at ?? '—' }}
          </p>
        </div>
        <div class="rounded-2xl border border-default bg-muted/35 p-4">
          <p class="text-xs uppercase tracking-[0.2em] text-muted">
            Paid
          </p>
          <p class="mt-2 text-sm font-semibold text-highlighted">
            {{ invoice.paid_at ?? '—' }}
          </p>
        </div>
      </div>

      <!-- TODO Phase 2.x: surface subtotal / tax breakdown when backend ships them.
           Backend currently exposes only amount_cents (single total). -->

      <div
        v-if="isPayable"
        class="mt-6 flex flex-wrap items-center justify-end gap-3"
      >
        <UAlert
          v-if="payError"
          color="error"
          :description="payError"
        />
        <UButton
          color="primary"
          icon="i-lucide-credit-card"
          :loading="paying"
          @click="payInvoice"
        >
          Pay invoice
        </UButton>
      </div>
    </UCard>

    <!-- TODO Phase 2.x: render line_items[] when backend ships them.
         Backend currently exposes only a single amount_cents + description. -->
    <!-- TODO Phase 2.x: render linked services / linked tickets when backend ships them. -->

    <UCard>
      <template #header>
        <p class="text-lg font-semibold text-highlighted">
          Invoice details
        </p>
      </template>

      <div class="space-y-3 text-sm">
        <div class="flex items-center justify-between gap-3">
          <span class="text-muted">Currency</span>
          <span class="font-semibold text-highlighted">
            {{ (invoice.currency ?? 'USD').toUpperCase() }}
          </span>
        </div>
        <div class="flex items-center justify-between gap-3">
          <span class="text-muted">Total</span>
          <span class="font-semibold text-highlighted">
            {{ formatCurrency(invoice.amount_cents) }}
          </span>
        </div>
        <div class="flex items-center justify-between gap-3">
          <span class="text-muted">Status</span>
          <UBadge
            color="neutral"
            variant="soft"
          >
            {{ invoice.status }}
          </UBadge>
        </div>
      </div>
    </UCard>
  </div>
</template>
