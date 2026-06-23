<script setup lang="ts">
definePageMeta({ layout: 'v1-admin' })

const ws = useStaffWorkspace()
await ws.load()
const { customers } = ws
const { launchChatRequest } = useStaffWorkspaceChatLauncher()

function launchCustomerBrief(customerId: string) {
  launchChatRequest({
    prompt: `Summarize customer ${customerId} across orders, tickets, invoices, security approvals, and the next internal action.`,
    personaId: 'ops',
    outputModeId: 'internal'
  })
}

function draftCustomerReply(customerId: string) {
  launchChatRequest({
    prompt: `Draft a customer-facing update for ${customerId} covering open orders, billing, and support follow-up in one concise note.`,
    personaId: 'billing',
    outputModeId: 'customer'
  })
}
</script>

<template>
  <div class="space-y-6">
    <UCard
      v-for="customer in customers"
      :key="customer.id"
      class="border border-default bg-elevated/80 shadow-sm"
    >
      <div class="grid gap-6 xl:grid-cols-[minmax(0,1.3fr)_0.7fr]">
        <div class="space-y-4">
          <div>
            <p class="text-xs uppercase tracking-[0.2em] text-muted">
              Customer
            </p>
            <h1 class="mt-2 text-2xl font-semibold text-highlighted">
              {{ customer.name || customer.email }}
            </h1>
            <p class="mt-2 text-sm leading-6 text-muted">
              {{ customer.email }}
            </p>
          </div>

          <div class="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            <div class="rounded-2xl border border-default bg-default/85 p-4">
              <p class="text-xs uppercase tracking-[0.2em] text-muted">
                Status
              </p>
              <p class="mt-2 text-sm font-semibold text-highlighted">
                {{ customer.status ?? '—' }}
              </p>
            </div>
            <div class="rounded-2xl border border-default bg-default/85 p-4">
              <p class="text-xs uppercase tracking-[0.2em] text-muted">
                Joined
              </p>
              <p class="mt-2 text-sm font-semibold text-highlighted">
                {{ customer.created_at ? new Date(String(customer.created_at)).toLocaleDateString() : '—' }}
              </p>
            </div>
            <!-- TODO Phase 2.x: wire customer.monthly_recurring_cents when backend ships it -->
            <!-- TODO Phase 2.x: wire customer.outstanding_balance_cents when backend ships it -->
          </div>
        </div>

        <div class="flex flex-col gap-3 rounded-[1.5rem] border border-default bg-default/85 p-4">
          <!-- TODO Phase 2.x: wire customer.primary_contact / billing_contact when backend ships them -->

          <div class="mt-auto space-y-2">
            <UButton
              block
              :to="versionPath(`/admin/customers/${customer.id}`)"
              color="primary"
              icon="i-lucide-arrow-up-right"
              label="Open detail"
            />
            <UButton
              block
              color="neutral"
              icon="i-lucide-sparkles"
              label="Internal brief"
              variant="soft"
              @click="launchCustomerBrief(customer.id)"
            />
            <UButton
              block
              color="neutral"
              icon="i-lucide-mail"
              label="Draft customer reply"
              variant="ghost"
              @click="draftCustomerReply(customer.id)"
            />
          </div>
        </div>
      </div>
    </UCard>

    <p
      v-if="customers.length === 0"
      class="rounded-2xl border border-default bg-default/85 p-8 text-center text-sm text-muted"
    >
      No customers loaded yet.
    </p>
  </div>
</template>
