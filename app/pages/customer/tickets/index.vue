<script setup lang="ts">
definePageMeta({ layout: 'v1-customer' })
import { computed, ref } from 'vue'

// Real backend Ticket shape per modules/customer/tickets/api/tickets.py:_to_dict.
// Composable types it loosely with [k: string]: unknown — locally-known fields
// are documented here. (dashboard aggregator currently returns [] because the
// modules.customer.tickets.engine module does not exist; once it ships,
// tickets.value will populate.)
interface RealTicket {
  id:          string
  subject:     string
  body?:       string
  status:      string
  priority?:   string
  created_at?: string | null
  updated_at?: string | null
}

const ws = useCustomerWorkspace()
await ws.load()
const { tickets } = ws

const realTickets = computed<RealTicket[]>(() => tickets.value as unknown as RealTicket[])

const expandedTicketIds = ref<string[]>([])
const ticketQuery = ref('')
const ticketStatusFilter = ref<string>('all')
const ticketSort = ref<'newest' | 'oldest' | 'priority' | 'status'>('newest')

const ticketPriorityOrder: Record<string, number> = {
  urgent: 0,
  high:   1,
  normal: 2,
  low:    3,
}

const ticketStatusOrder: Record<string, number> = {
  open:     0,
  pending:  1,
  resolved: 2,
  closed:   3,
}

const ticketStatusOptions = computed(() => {
  return ['all', ...new Set(realTickets.value.map(t => t.status))]
})

function parseTimeline(value: string | null | undefined): number {
  if (!value) return 0
  const parsed = Date.parse(value)
  return Number.isNaN(parsed) ? 0 : parsed
}

const filteredTickets = computed(() => {
  const query = ticketQuery.value.trim().toLowerCase()

  return [...realTickets.value]
    .filter(ticket => {
      if (ticketStatusFilter.value !== 'all' && ticket.status !== ticketStatusFilter.value) {
        return false
      }

      if (!query) {
        return true
      }

      const haystack = [
        ticket.id,
        ticket.subject,
        ticket.body ?? '',
        ticket.status,
        ticket.priority ?? '',
      ].join(' ').toLowerCase()

      return haystack.includes(query)
    })
    .sort((left, right) => {
      const leftU = left.updated_at ?? left.created_at
      const rightU = right.updated_at ?? right.created_at

      if (ticketSort.value === 'oldest') {
        return parseTimeline(leftU) - parseTimeline(rightU)
      }

      if (ticketSort.value === 'priority') {
        return (ticketPriorityOrder[left.priority ?? 'normal'] ?? 99) - (ticketPriorityOrder[right.priority ?? 'normal'] ?? 99)
          || parseTimeline(rightU) - parseTimeline(leftU)
      }

      if (ticketSort.value === 'status') {
        return (ticketStatusOrder[left.status] ?? 99) - (ticketStatusOrder[right.status] ?? 99)
          || parseTimeline(rightU) - parseTimeline(leftU)
      }

      return parseTimeline(rightU) - parseTimeline(leftU)
    })
})

const hasActiveTicketControls = computed(() => {
  return Boolean(ticketQuery.value.trim())
    || ticketStatusFilter.value !== 'all'
    || ticketSort.value !== 'newest'
})

function isExpanded(ticketId: string) {
  return expandedTicketIds.value.includes(ticketId)
}

function toggleTicket(ticketId: string) {
  expandedTicketIds.value = isExpanded(ticketId)
    ? expandedTicketIds.value.filter(id => id !== ticketId)
    : [...expandedTicketIds.value, ticketId]
}

function formatOptionLabel(value: string) {
  return value
    .split(/[- _]/)
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

function resetTicketControls() {
  ticketQuery.value = ''
  ticketStatusFilter.value = 'all'
  ticketSort.value = 'newest'
}
</script>

<template>
  <div class="space-y-6">
    <UAlert
      color="primary"
      icon="i-lucide-life-buoy"
      variant="subtle"
      title="Your tickets"
      description="Open a new ticket or expand an existing thread to follow the conversation."
    />

    <div class="flex justify-end">
      <UButton
        color="primary"
        icon="i-lucide-plus"
        label="New ticket"
        :to="versionPath('/customer/tickets/new')"
        size="sm"
      />
    </div>

    <UCard
      class="border border-default bg-elevated/80 shadow-sm"
      :ui="{ body: 'p-4 sm:p-5' }"
    >
      <div class="flex flex-col gap-4">
        <div class="grid gap-3 xl:grid-cols-[minmax(0,1.5fr)_repeat(2,minmax(0,0.75fr))]">
          <label class="relative block">
            <UIcon
              class="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-dimmed"
              name="i-lucide-search"
            />
            <input
              v-model="ticketQuery"
              class="h-11 w-full rounded-2xl border border-default bg-default/90 pl-10 pr-4 text-sm text-default outline-none transition focus:border-primary/40"
              placeholder="Search ticket id, subject, body, status..."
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
                {{ status === 'all' ? 'All statuses' : formatOptionLabel(status) }}
              </option>
            </select>
            <UIcon
              class="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-dimmed"
              name="i-lucide-chevron-down"
            />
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
              <option value="status">
                Status
              </option>
            </select>
            <UIcon
              class="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-dimmed"
              name="i-lucide-arrow-up-down"
            />
          </label>
        </div>

        <div class="flex items-center justify-between gap-3">
          <p class="text-sm text-muted">
            {{ filteredTickets.length }} ticket{{ filteredTickets.length === 1 ? '' : 's' }}
          </p>

          <UButton
            v-if="hasActiveTicketControls"
            color="neutral"
            label="Reset"
            size="sm"
            variant="ghost"
            @click="resetTicketControls"
          />
        </div>
      </div>
    </UCard>

    <div class="space-y-4">
      <UCard
        v-if="!filteredTickets.length"
        class="border border-dashed border-default bg-elevated/70 shadow-sm"
        :ui="{ body: 'p-6 text-center' }"
      >
        <p class="text-sm font-medium text-highlighted">
          No tickets yet.
        </p>
        <p class="mt-2 text-sm text-muted">
          Open a new ticket to get a thread started.
        </p>
      </UCard>

      <UCard
        v-for="ticket in filteredTickets"
        :key="ticket.id"
        class="overflow-hidden border border-default bg-elevated/80 shadow-sm"
        :ui="{ body: 'p-0' }"
      >
        <button
          class="w-full px-4 py-4 text-left"
          type="button"
          @click="toggleTicket(ticket.id)"
        >
          <div class="flex items-start justify-between gap-4">
            <div class="min-w-0 flex-1">
              <div class="flex flex-wrap items-center gap-2">
                <UBadge
                  color="neutral"
                  variant="soft"
                >
                  {{ ticket.id }}
                </UBadge>
                <p class="text-base font-semibold text-highlighted">
                  {{ ticket.subject }}
                </p>
              </div>

              <!-- TODO Phase 2.x: render aiSummary / customerAction when backend ships them -->
              <p
                v-if="ticket.body"
                class="mt-2 line-clamp-2 text-sm leading-6 text-muted"
              >
                {{ ticket.body }}
              </p>

              <div class="mt-2 flex flex-wrap gap-2">
                <UBadge
                  color="neutral"
                  variant="soft"
                >
                  {{ formatOptionLabel(ticket.status) }}
                </UBadge>
                <UBadge
                  v-if="ticket.priority"
                  color="primary"
                  variant="subtle"
                >
                  {{ formatOptionLabel(ticket.priority) }}
                </UBadge>
                <span
                  v-if="ticket.updated_at"
                  class="text-xs text-muted"
                >
                  Updated {{ ticket.updated_at }}
                </span>
              </div>
            </div>

            <UIcon
              class="mt-1 size-5 shrink-0 text-dimmed transition-transform duration-200"
              :class="isExpanded(ticket.id) ? 'rotate-180' : ''"
              name="i-lucide-chevron-down"
            />
          </div>
        </button>

        <Transition
          enter-active-class="transition duration-200 ease-out"
          enter-from-class="-translate-y-2 opacity-0"
          enter-to-class="translate-y-0 opacity-100"
          leave-active-class="transition duration-150 ease-in"
          leave-from-class="translate-y-0 opacity-100"
          leave-to-class="-translate-y-2 opacity-0"
        >
          <div
            v-if="isExpanded(ticket.id)"
            class="border-t border-default px-4 pb-4 pt-4"
          >
            <!-- TODO Phase 2.x: wire assignee / messages[] / linkedOrderId / linkedServiceId / linkedInvoiceId
                 once GET /api/me/dashboard tickets.items[] (or a dedicated /api/tickets/{id} round-trip)
                 ships these. The existing GET /api/tickets/{id} returns messages already — we can
                 round-trip on expand in Phase 2.x once tickets/[id].vue lands (Task 10). -->
            <div class="grid gap-3 sm:grid-cols-2">
              <div class="rounded-2xl border border-default bg-default/90 p-3.5">
                <p class="text-xs uppercase tracking-[0.2em] text-muted">
                  Opened
                </p>
                <p class="mt-2 text-sm font-semibold text-highlighted">
                  {{ ticket.created_at ?? '—' }}
                </p>
              </div>
              <div class="rounded-2xl border border-default bg-default/90 p-3.5">
                <p class="text-xs uppercase tracking-[0.2em] text-muted">
                  Updated
                </p>
                <p class="mt-2 text-sm font-semibold text-highlighted">
                  {{ ticket.updated_at ?? '—' }}
                </p>
              </div>
            </div>

            <div
              v-if="ticket.body"
              class="mt-3 rounded-2xl border border-default bg-default/90 p-3.5"
            >
              <p class="text-sm font-semibold text-highlighted">
                Body
              </p>
              <p class="mt-2 whitespace-pre-line text-sm leading-6 text-muted">
                {{ ticket.body }}
              </p>
            </div>
          </div>
        </Transition>
      </UCard>
    </div>
  </div>
</template>
