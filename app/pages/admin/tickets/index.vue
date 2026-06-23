<script setup lang="ts">
definePageMeta({ layout: 'v1-admin' })
import { computed, ref } from 'vue'

const ws = useStaffWorkspace()
await ws.load()
const { tickets, getCustomerById } = ws
const { launchChatRequest } = useStaffWorkspaceChatLauncher()

type TicketRecord = (typeof tickets.value)[number]

const expandedTicketIds = ref<string[]>([])
const ticketQuery = ref('')
const ticketStatusFilter = ref<string>('all')
const ticketPriorityFilter = ref<string>('all')
const ticketSort = ref<'newest' | 'oldest' | 'priority'>('newest')

const ticketPriorityOrder: Record<string, number> = {
  high: 0,
  medium: 1,
  low: 2,
}

const ticketStatusOptions = computed(() => {
  const statuses = new Set<string>()
  for (const t of tickets.value) {
    if (typeof t.status === 'string') statuses.add(t.status)
  }
  return ['all', ...statuses]
})

const ticketPriorityOptions = computed(() => {
  const priorities = new Set<string>()
  for (const t of tickets.value) {
    const p = (t as { priority?: unknown }).priority
    if (typeof p === 'string') priorities.add(p)
  }
  return ['all', ...priorities]
})

function customerLabel(customerId: unknown): string {
  if (!customerId) return '—'
  const c = getCustomerById(String(customerId))
  return c?.name || c?.email || String(customerId)
}

function ticketTimestamp(ticket: TicketRecord): number {
  const ts = (ticket as { created_at?: unknown }).created_at
  return typeof ts === 'string' ? Date.parse(ts) : 0
}

const filteredTickets = computed(() => {
  const query = ticketQuery.value.trim().toLowerCase()

  return [...tickets.value]
    .filter(ticket => {
      const status = String((ticket as { status?: unknown }).status ?? '')
      const priority = String((ticket as { priority?: unknown }).priority ?? '')

      if (ticketStatusFilter.value !== 'all' && status !== ticketStatusFilter.value) {
        return false
      }

      if (ticketPriorityFilter.value !== 'all' && priority !== ticketPriorityFilter.value) {
        return false
      }

      if (!query) return true

      const customerId = String((ticket as { customer_id?: unknown }).customer_id ?? '')
      return [
        String(ticket.id),
        String(ticket.subject ?? ''),
        String((ticket as { body?: unknown }).body ?? ''),
        customerLabel(customerId),
        status,
        priority,
      ].join(' ').toLowerCase().includes(query)
    })
    .sort((left, right) => {
      if (ticketSort.value === 'oldest') {
        return ticketTimestamp(left) - ticketTimestamp(right)
      }

      if (ticketSort.value === 'priority') {
        const lp = String((left as { priority?: unknown }).priority ?? '')
        const rp = String((right as { priority?: unknown }).priority ?? '')
        return (ticketPriorityOrder[lp] ?? 99) - (ticketPriorityOrder[rp] ?? 99)
      }

      return ticketTimestamp(right) - ticketTimestamp(left)
    })
})

function isExpanded(ticketId: string) {
  return expandedTicketIds.value.includes(ticketId)
}

function toggleTicket(ticketId: string) {
  expandedTicketIds.value = isExpanded(ticketId)
    ? expandedTicketIds.value.filter(id => id !== ticketId)
    : [...expandedTicketIds.value, ticketId]
}

function openTicketAi(ticket: TicketRecord, outputModeId: 'internal' | 'customer' = 'internal') {
  launchChatRequest({
    prompt: outputModeId === 'customer'
      ? `Draft a customer-facing update for ticket ${ticket.id} that explains the current status and the next step.`
      : `Summarize ticket ${ticket.id} for the internal queue, including owner recommendation and customer dependency.`,
    personaId: 'ops',
    outputModeId,
  })
}
</script>

<template>
  <div class="space-y-6">
    <UCard class="border border-default bg-elevated/80 shadow-sm">
      <div class="grid gap-3 xl:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,0.72fr))]">
        <label class="relative block">
          <UIcon
            class="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-dimmed"
            name="i-lucide-search"
          />
          <input
            v-model="ticketQuery"
            class="h-11 w-full rounded-2xl border border-default bg-default/90 pl-10 pr-4 text-sm text-default outline-none transition focus:border-primary/40"
            placeholder="Search ticket, customer, subject, or body..."
            type="text"
          >
        </label>

        <label class="relative block">
          <select
            v-model="ticketStatusFilter"
            class="h-11 w-full appearance-none rounded-2xl border border-default bg-default/90 px-4 pr-10 text-sm text-default outline-none transition focus:border-primary/40"
          >
            <option
              v-for="status in ticketStatusOptions"
              :key="status"
              :value="status"
            >
              {{ status === 'all' ? 'All statuses' : status }}
            </option>
          </select>
          <UIcon class="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-dimmed" name="i-lucide-chevron-down" />
        </label>

        <label class="relative block">
          <select
            v-model="ticketPriorityFilter"
            class="h-11 w-full appearance-none rounded-2xl border border-default bg-default/90 px-4 pr-10 text-sm text-default outline-none transition focus:border-primary/40"
          >
            <option
              v-for="priority in ticketPriorityOptions"
              :key="priority"
              :value="priority"
            >
              {{ priority === 'all' ? 'All priorities' : priority }}
            </option>
          </select>
          <UIcon class="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-dimmed" name="i-lucide-chevron-down" />
        </label>

        <label class="relative block">
          <select
            v-model="ticketSort"
            class="h-11 w-full appearance-none rounded-2xl border border-default bg-default/90 px-4 pr-10 text-sm text-default outline-none transition focus:border-primary/40"
          >
            <option value="newest">
              Newest first
            </option>
            <option value="oldest">
              Oldest first
            </option>
            <option value="priority">
              Priority
            </option>
          </select>
          <UIcon class="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-dimmed" name="i-lucide-arrow-up-down" />
        </label>
      </div>
    </UCard>

    <div class="space-y-4">
      <UCard
        v-if="filteredTickets.length === 0"
        class="border border-default bg-elevated/80 shadow-sm"
      >
        <p class="text-sm text-muted">
          No tickets match the current filters.
        </p>
      </UCard>

      <UCard
        v-for="ticket in filteredTickets"
        :key="String(ticket.id)"
        class="overflow-hidden border border-default bg-elevated/80 shadow-sm"
        :ui="{ body: 'p-0' }"
      >
        <button
          class="flex w-full items-start justify-between gap-4 px-4 py-4 text-left transition hover:bg-default/30"
          type="button"
          @click="toggleTicket(String(ticket.id))"
        >
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <p class="text-sm font-semibold text-highlighted">
                {{ ticket.subject }}
              </p>
              <UBadge color="neutral" variant="soft">{{ ticket.status ?? '—' }}</UBadge>
              <UBadge color="warning" variant="soft">{{ (ticket as { priority?: unknown }).priority ?? '—' }}</UBadge>
            </div>
            <p class="mt-2 text-xs uppercase tracking-[0.18em] text-dimmed">
              {{ customerLabel((ticket as { customer_id?: unknown }).customer_id) }}
              <span v-if="(ticket as { created_at?: unknown }).created_at">
                · {{ new Date(String((ticket as { created_at?: unknown }).created_at)).toLocaleString() }}
              </span>
            </p>
            <!-- TODO Phase 2.x: ticket.aiSummary - autonomous_care can compose this; not on the base /tickets payload yet -->
          </div>

          <UIcon class="mt-1 size-5 shrink-0 text-dimmed transition" :class="isExpanded(String(ticket.id)) ? 'rotate-180' : ''" name="i-lucide-chevron-down" />
        </button>

        <div
          v-if="isExpanded(String(ticket.id))"
          class="border-t border-default px-4 py-4"
        >
          <div class="grid gap-4 xl:grid-cols-[minmax(0,1.05fr)_0.95fr]">
            <div class="space-y-4">
              <div class="rounded-2xl border border-default bg-default/85 p-4">
                <p class="text-xs uppercase tracking-[0.18em] text-muted">
                  Body
                </p>
                <p class="mt-2 whitespace-pre-wrap text-sm leading-6 text-muted">
                  {{ (ticket as { body?: unknown }).body ?? '—' }}
                </p>
              </div>
              <!-- TODO Phase 2.x: assignee + recommendedOwner picker - backend has no ticket-assignment column yet -->
              <!-- TODO Phase 2.x: customerAction summary line + internalNotes[] thread - not on the base ticket payload -->
              <!-- TODO Phase 2.x: linkedOrderId / linkedServerId / linkedInvoiceId - tickets have no FKs to those tables yet -->
            </div>

            <div class="space-y-2">
              <UButton
                block
                :to="versionPath(`/admin/customers/${(ticket as { customer_id?: unknown }).customer_id}`)"
                color="neutral"
                icon="i-lucide-building-2"
                label="Open customer"
                variant="soft"
              />
              <UButton
                block
                color="neutral"
                icon="i-lucide-sparkles"
                label="Internal brief"
                variant="ghost"
                @click="openTicketAi(ticket)"
              />
              <UButton
                block
                color="neutral"
                icon="i-lucide-mail"
                label="Draft customer reply"
                variant="ghost"
                @click="openTicketAi(ticket, 'customer')"
              />
              <!-- TODO Phase 2.x: send-reply textarea wired to POST /api/admin/tickets/{id}/reply once a ticket-detail page lands; the list page has no inline composer in the original design -->
              <!-- TODO Phase 2.x: status-change action - no PATCH /tickets/{id} endpoint yet -->
            </div>
          </div>
        </div>
      </UCard>
    </div>
  </div>
</template>
