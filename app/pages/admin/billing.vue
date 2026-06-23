<script setup lang="ts">
definePageMeta({ layout: 'v1-admin' })
import { computed } from 'vue'

const ws = useStaffWorkspace()
await ws.load()
const { invoices, refunds, formatCurrency, getCustomerById } = ws
const { launchChatRequest } = useStaffWorkspaceChatLauncher()

type InvoiceRecord = (typeof invoices.value)[number]
type RefundRecord = (typeof refunds.value)[number]

// Invoices that are not paid/void/refunded count as open
function isOpenInvoice(i: InvoiceRecord): boolean {
  const status = String((i as { status?: unknown }).status ?? '')
  return status !== 'paid' && status !== 'void' && status !== 'refunded'
}

const openInvoices = computed<InvoiceRecord[]>(() => {
  return [...invoices.value]
    .filter(isOpenInvoice)
    .sort((a, b) => {
      const ai = String((a as { issued_at?: unknown }).issued_at ?? '')
      const bi = String((b as { issued_at?: unknown }).issued_at ?? '')
      // newest issued first
      return Date.parse(bi) - Date.parse(ai)
    })
})

const totalOutstandingCents = computed(() => {
  return openInvoices.value.reduce(
    (sum, i) => sum + (Number((i as { amount_cents?: unknown }).amount_cents) || 0),
    0,
  )
})

const overdueInvoiceCount = computed(() => {
  const now = Date.now()
  return openInvoices.value.filter(i => {
    const due = String((i as { due_at?: unknown }).due_at ?? '')
    if (!due) return false
    const t = Date.parse(due)
    return Number.isFinite(t) && t < now
  }).length
})

// Refunds in last 30 days (created_at)
const refundsLast30dCents = computed(() => {
  const cutoff = Date.now() - 30 * 24 * 60 * 60 * 1000
  return refunds.value
    .filter((r: RefundRecord) => {
      const c = String((r as { created_at?: unknown }).created_at ?? '')
      const t = Date.parse(c)
      return Number.isFinite(t) && t >= cutoff
    })
    .reduce(
      (sum, r) => sum + (Number((r as { amount_cents?: unknown }).amount_cents) || 0),
      0,
    )
})

const recentRefunds = computed<RefundRecord[]>(() => {
  return [...refunds.value]
    .sort((a, b) => {
      const ai = String((a as { created_at?: unknown }).created_at ?? '')
      const bi = String((b as { created_at?: unknown }).created_at ?? '')
      return Date.parse(bi) - Date.parse(ai)
    })
    .slice(0, 6)
})

function customerLabel(customerId: unknown): string {
  if (!customerId) return '—'
  const c = getCustomerById(String(customerId))
  return c?.name || c?.email || String(customerId).slice(0, 8)
}

function draftInvoiceReply(invoice: InvoiceRecord) {
  launchChatRequest({
    prompt: `Draft a customer-facing explanation for invoice ${invoice.id}, including the line-item breakdown and any next billing action required from the team.`,
    personaId: 'billing',
    outputModeId: 'customer'
  })
}
</script>

<template>
  <div class="space-y-6">
    <section class="grid gap-4 md:grid-cols-3">
      <UCard class="border border-default bg-elevated/80 shadow-sm">
        <p class="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
          Outstanding
        </p>
        <p class="mt-3 text-3xl font-semibold tracking-tight text-highlighted">
          {{ formatCurrency(totalOutstandingCents) }}
        </p>
        <p class="mt-2 text-xs text-muted">
          {{ openInvoices.length }} open invoice{{ openInvoices.length === 1 ? '' : 's' }}
        </p>
      </UCard>

      <UCard class="border border-default bg-elevated/80 shadow-sm">
        <p class="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
          Overdue
        </p>
        <p class="mt-3 text-3xl font-semibold tracking-tight text-highlighted">
          {{ overdueInvoiceCount }}
        </p>
        <p class="mt-2 text-xs text-muted">
          Past due date
        </p>
      </UCard>

      <UCard class="border border-default bg-elevated/80 shadow-sm">
        <p class="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
          Refunds (30d)
        </p>
        <p class="mt-3 text-3xl font-semibold tracking-tight text-highlighted">
          {{ formatCurrency(refundsLast30dCents) }}
        </p>
        <p class="mt-2 text-xs text-muted">
          Issued in last 30 days
        </p>
      </UCard>
    </section>

    <div class="grid gap-4 xl:grid-cols-[minmax(0,1.2fr)_0.8fr]">
      <UCard class="border border-default bg-elevated/80 shadow-sm">
        <template #header><p class="text-lg font-semibold text-highlighted">Open invoices</p></template>
        <div class="space-y-4">
          <div
            v-for="invoice in openInvoices"
            :key="String(invoice.id)"
            class="rounded-[1.35rem] border border-default bg-default/85 p-4"
          >
            <div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div class="min-w-0">
                <p class="text-sm font-semibold text-highlighted">
                  {{ String(invoice.id).slice(0, 8) }} · {{ customerLabel((invoice as { customer_id?: unknown }).customer_id) }}
                </p>
                <p class="mt-2 text-sm leading-6 text-muted">
                  {{ formatCurrency(Number((invoice as { amount_cents?: unknown }).amount_cents) || 0) }}
                  <span v-if="(invoice as { description?: unknown }).description" class="text-dimmed">
                    · {{ (invoice as { description?: unknown }).description }}
                  </span>
                </p>
                <p class="mt-2 text-xs uppercase tracking-[0.18em] text-dimmed">
                  Status · {{ (invoice as { status?: unknown }).status ?? '—' }}
                  <span v-if="(invoice as { due_at?: unknown }).due_at">
                    · due {{ new Date(String((invoice as { due_at?: unknown }).due_at)).toLocaleDateString() }}
                  </span>
                </p>
              </div>

              <div class="flex flex-wrap gap-2">
                <UButton
                  color="neutral"
                  icon="i-lucide-mail"
                  label="Draft reply"
                  size="sm"
                  variant="soft"
                  @click="draftInvoiceReply(invoice)"
                />
                <UButton
                  v-if="(invoice as { customer_id?: unknown }).customer_id"
                  :to="versionPath(`/admin/customers/${(invoice as { customer_id?: unknown }).customer_id}`)"
                  color="neutral"
                  icon="i-lucide-building-2"
                  label="Customer"
                  size="sm"
                  variant="ghost"
                />
              </div>
            </div>
          </div>

          <p
            v-if="openInvoices.length === 0"
            class="text-sm text-muted"
          >
            No open invoices.
          </p>
        </div>
        <!-- TODO Phase 2.x: invoice.reviewState / nextAction / owner — backend has no review-workflow columns yet -->
      </UCard>

      <UCard class="border border-default bg-elevated/80 shadow-sm">
        <template #header><p class="text-lg font-semibold text-highlighted">Recent refunds</p></template>
        <div class="space-y-4">
          <div
            v-for="refund in recentRefunds"
            :key="String(refund.id)"
            class="rounded-[1.35rem] border border-default bg-default/85 p-4"
          >
            <p class="text-sm font-semibold text-highlighted">
              {{ customerLabel((refund as { customer_id?: unknown }).customer_id) }}
            </p>
            <p class="mt-2 text-sm leading-6 text-muted">
              {{ (refund as { reason?: unknown }).reason ?? '—' }}
            </p>
            <div class="mt-3 flex items-center justify-between gap-3">
              <span class="text-sm font-semibold text-highlighted">
                {{ formatCurrency(Number((refund as { amount_cents?: unknown }).amount_cents) || 0) }}
              </span>
              <UBadge color="neutral" variant="soft">
                {{ (refund as { status?: unknown }).status ?? '—' }}
              </UBadge>
            </div>
          </div>

          <p
            v-if="recentRefunds.length === 0"
            class="text-sm text-muted"
          >
            No refunds recorded.
          </p>
        </div>
        <!-- TODO Phase 2.x: draft-credit approve flow — backend exposes only POST /api/admin/billing/refunds (issued immediately, owner-gated). A "draft credit" review-queue model needs a new table + status='draft' transition to wire here. -->
      </UCard>
    </div>
  </div>
</template>
