<script setup lang="ts">
definePageMeta({ layout: 'v1-customer' })
import { computed } from 'vue'

const ws = useCustomerWorkspace()
await ws.load()
const { services } = ws
const route = useRoute()

const isV1CustomerRoute = computed(() => route.path.startsWith('/customer'))
</script>

<template>
  <div class="space-y-6">
    <div
      v-if="services.length"
      class="grid gap-4 xl:grid-cols-2"
    >
      <UCard
        v-for="service in services"
        :key="service.id"
      >
        <template #header>
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="text-lg font-semibold text-highlighted">
                {{ (service.shortLabel as string | undefined) ?? service.make_model }}
              </p>
              <!-- TODO Phase 2.x: render service.notes when backend ships per-service notes -->
            </div>
            <UBadge
              color="primary"
              variant="subtle"
            >
              {{ service.status }}
            </UBadge>
          </div>
        </template>

        <!-- TODO Phase 2.x: wire footprint / rack / monthlyRecurring / supportPlan / power / bandwidth
             when backend extends GET /api/me/dashboard servers.items[] with these fields.
             For now only the make_model + status are reliable. -->
        <div class="rounded-2xl border border-default bg-muted/35 p-4 text-sm text-muted">
          <p class="text-xs uppercase tracking-[0.2em] text-muted">
            Identifier
          </p>
          <p class="mt-2 text-sm font-semibold text-highlighted">
            {{ service.id }}
          </p>
        </div>

        <template #footer>
          <div class="flex items-center justify-end gap-3">
            <UButton
              v-if="!isV1CustomerRoute"
              :to="versionPath(`/customer/services/${service.id}`)"
              color="neutral"
              trailing-icon="i-lucide-arrow-right"
              variant="soft"
            >
              View detail
            </UButton>
          </div>
        </template>
      </UCard>
    </div>
    <p
      v-else
      class="text-sm text-muted"
    >
      No services yet.
    </p>
  </div>
</template>
