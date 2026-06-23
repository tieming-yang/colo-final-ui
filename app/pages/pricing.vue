<script setup lang="ts">
import { computed } from 'vue'
import { usePricing } from '~/composables/usePricing'

const { hardwareClasses, loadAll, formatPrice, tiersByKind } = usePricing()
await loadAll()

// Backward-compat alias for template references to pricingPlans
const pricingPlans = computed(() =>
  (tiersByKind.value.tier ?? []).map(p => ({
    id: p.sku.replace('tier-', ''),
    name: p.display_name,
    price: p.monthly_cents ?? 0,
    description: p.description ?? '',
    features: [] as string[],
  }))
)
</script>

<template>
  <UContainer class="py-8 lg:py-10">
    <div class="mb-8">
      <h1 class="text-3xl font-semibold text-highlighted">Pricing</h1>
      <p class="mt-2 text-muted-foreground">Transparent, usage-based pricing. No surprises.</p>
    </div>

    <!-- Management tier cards -->
    <section class="mb-12">
      <h2 class="text-xl font-semibold mb-4">Management plans</h2>
      <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <UCard
          v-for="plan in pricingPlans"
          :key="plan.id"
          class="flex flex-col"
        >
          <template #header>
            <div class="flex items-start justify-between gap-2">
              <p class="font-semibold text-highlighted">{{ plan.name }}</p>
              <span class="text-sm font-semibold text-primary">
                {{ formatPrice(plan.price) }}<span class="text-xs font-normal text-muted">/mo</span>
              </span>
            </div>
          </template>

          <p class="text-sm text-muted">{{ plan.description }}</p>

          <template #footer>
            <UButton
              block
              color="neutral"
              variant="outline"
              @click="navigateTo('/order?plan=' + plan.id)"
            >
              Get started
            </UButton>
          </template>
        </UCard>
      </div>
    </section>

    <!-- Hardware-class cards (BM rentals) — added in Phase 1 data binding;
         see brief docs/design/briefs/public-pricing-bm-cards.md on vue-prototype -->
    <section v-if="hardwareClasses.length" class="mt-12 max-w-6xl mx-auto">
      <h2 class="text-2xl font-bold mb-6">Bare metal — rent from us</h2>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <UCard v-for="hw in hardwareClasses" :key="hw.sku" class="flex flex-col">
          <template #header>
            <div class="flex items-start justify-between mb-2">
              <h3 class="text-lg font-semibold">{{ hw.display_name }}</h3>
              <span
                class="text-sm"
                :class="hw.available_count ? 'text-green-600' : 'text-muted-foreground'"
              >
                {{ hw.available_count > 0 ? `${hw.available_count} available` : 'Out of stock — notify me' }}
              </span>
            </div>
          </template>

          <p class="text-sm text-muted-foreground mb-4">{{ hw.description }}</p>
          <div class="text-2xl font-bold">
            {{ formatPrice(hw.monthly_cents) }}<span class="text-sm font-normal">/mo</span>
          </div>

          <template #footer>
            <UButton
              block
              :disabled="!hw.available_count"
              @click="navigateTo('/order?intent=rent&sku=' + hw.sku)"
            >
              {{ hw.available_count ? 'Rent now' : 'Notify me' }}
            </UButton>
          </template>
        </UCard>
      </div>
    </section>
  </UContainer>
</template>
