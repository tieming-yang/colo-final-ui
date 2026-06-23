<script setup lang="ts">
definePageMeta({ layout: 'v1-customer' })
import { computed } from 'vue'

const ws = useCustomerWorkspace()
await ws.load()
const { invoices, latestInvoice, formatCurrency } = ws
const route = useRoute()

const isV1CustomerRoute = computed(() => route.path.startsWith('/customer'))

// Outstanding balance derived client-side from unpaid invoices.
// Real composable does not expose billing.summary.* — see TODOs below.
const outstandingBalanceCents = computed(() =>
  invoices.value
    .filter(i => i.status !== 'paid')
    .reduce((sum, i) => sum + (i.amount_cents ?? 0), 0)
)
</script>

<template>
  <div class="space-y-6">
    <!-- TODO Phase 2.x: wire monthlyRecurring + paymentMethod + nextInvoiceDate when backend ships /api/me/billing/summary -->
    <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      <UCard>
        <p class="text-xs uppercase tracking-[0.2em] text-muted">
          Outstanding balance
        </p>
        <p class="mt-2 text-xl font-semibold text-highlighted">
          {{ formatCurrency(outstandingBalanceCents) }}
        </p>
      </UCard>
      <UCard
        v-if="latestInvoice"
        class="md:col-span-3 xl:col-span-3"
      >
        <p class="text-xs uppercase tracking-[0.2em] text-muted">
          Latest invoice
        </p>
        <p class="mt-2 text-xl font-semibold text-highlighted">
          {{ latestInvoice.id }} · {{ formatCurrency(latestInvoice.amount_cents) }} · {{ latestInvoice.status }}
        </p>
      </UCard>
    </div>

    <div class="grid gap-6 xl:grid-cols-[minmax(0,1fr)_0.9fr]">
      <UCard>
        <template #header>
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="text-lg font-semibold text-highlighted">
                Invoice history
              </p>
              <p class="mt-1 text-sm text-muted">
                Every invoice is tied back to the same service, order, and ticket records.
              </p>
            </div>
            <UBadge
              v-if="latestInvoice"
              color="warning"
              variant="subtle"
            >
              {{ latestInvoice.id }}
            </UBadge>
          </div>
        </template>

        <div
          v-if="invoices.length"
          class="space-y-3"
        >
          <div
            v-for="invoice in invoices"
            :key="invoice.id"
            class="rounded-2xl border border-default p-4"
          >
            <div class="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p class="text-sm font-semibold text-highlighted">
                  {{ invoice.id }}
                </p>
              </div>
              <div class="text-right">
                <p class="text-sm font-semibold text-highlighted">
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

            <!-- TODO Phase 2.x: surface invoice.period / issued_at / due_at / ticketIds when backend ships them -->

            <div class="mt-4 flex justify-end">
              <UButton
                v-if="!isV1CustomerRoute"
                :to="versionPath(`/customer/billing/invoices/${invoice.id}`)"
                color="neutral"
                trailing-icon="i-lucide-arrow-right"
                variant="soft"
              >
                Open invoice
              </UButton>
            </div>
          </div>
        </div>
        <p
          v-else
          class="text-sm text-muted"
        >
          No invoices yet.
        </p>
      </UCard>

      <UCard>
        <template #header>
          <p class="text-lg font-semibold text-highlighted">
            Payment and support notes
          </p>
        </template>

        <!-- TODO Phase 2.x: wire expert-support hourly rate + recent payments when backend ships /api/me/billing/payments + billing.summary.expertSupportRate -->
        <p class="text-sm text-muted">
          Expert support is billable hourly and only starts after the customer approves the handoff. Payment history will appear here once the backend ships /api/me/billing/payments.
        </p>
      </UCard>
    </div>
  </div>
</template>
