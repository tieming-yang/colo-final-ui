<script setup lang="ts">
import { computed } from 'vue'
import {
  CUSTOMER_SIDEBAR_SECTIONS,
  isCustomerNavItemActive
} from '~/constants/customer-workspace'
import { useAuthStore } from '~/stores/auth'

const auth = useAuthStore()
const userName    = computed(() => auth.user?.name ?? '')
const userCompany = computed(() => auth.user?.company ?? auth.user?.email ?? '')

const props = withDefaults(defineProps<{
  collapsed?: boolean
  mobile?: boolean
}>(), {
  collapsed: false,
  mobile: false
})

const emit = defineEmits<{
  select: []
}>()

const route = useRoute()
const isMobileExpanded = computed(() => props.mobile && !props.collapsed)
const isProfileActive = computed(() => isActive('/customer/profile', 'exact'))
const customerInitials = computed(() => {
  return userName.value
    .split(' ')
    .map(part => part.charAt(0))
    .join('')
    .slice(0, 2)
    .toUpperCase()
})

function isActive(to: string, match: 'exact' | 'prefix') {
  return isCustomerNavItemActive({ id: to, label: to, to, icon: '', match }, route.path)
}

function getNavButtonClass(to: string, match: 'exact' | 'prefix') {
  const active = isActive(to, match)

  if (props.mobile) {
    return active
      ? 'border border-primary/20 bg-primary/12 text-primary shadow-sm hover:bg-primary/12'
      : 'border border-transparent text-default hover:bg-default'
  }

  if (props.collapsed) {
    return active
      ? 'border border-primary/20 bg-primary/12 text-primary shadow-sm hover:bg-primary/12'
      : 'border border-transparent text-default hover:bg-default'
  }

  return active
    ? 'border border-primary/20 bg-primary/12 text-primary shadow-sm hover:bg-primary/12'
    : 'border border-transparent text-default hover:bg-default'
}
</script>

<template>
  <div class="flex max-h-svh flex-col pb-10">
    <div
      class="border-b border-default px-4 py-4"
      :class="isMobileExpanded ? 'px-3 py-5' : ''"
    >
      <NuxtLink
        aria-label="ColoAgents home"
        class="flex items-center"
        :class="isMobileExpanded ? 'justify-center' : collapsed ? 'justify-center' : 'justify-start'"
        :to="versionPath('/')"
        @click="emit('select')"
      >
        <AppLogo class="h-8 w-auto" />
      </NuxtLink>
    </div>

    <div
      class="flex-1 px-3 py-4"
      :class="isMobileExpanded ? 'overflow-y-auto px-3 py-5 pb-28' : collapsed ? 'overflow-hidden px-0' : 'overflow-hidden'"
    >
      <div
        v-for="section in CUSTOMER_SIDEBAR_SECTIONS"
        :key="section.id"
        class="last:mb-0"
        :class="isMobileExpanded ? 'mb-7' : 'mb-5'"
      >
        <p
          v-if="!collapsed"
          class="font-medium uppercase tracking-[0.18em] text-dimmed"
          :class="isMobileExpanded ? 'px-0 pb-3 text-center text-[12px]' : 'px-3 pb-2 text-[11px]'"
        >
          {{ section.label }}
        </p>

        <div
          v-else
          class="mx-auto mb-3 h-px w-10 bg-default"
        />

        <div
          class="space-y-1"
          :class="collapsed ? 'flex flex-col items-center justify-center-safe' : ''"
        >
          <UButton
            v-for="item in section.items"
            :key="item.id"
            :aria-label="item.label"
            :title="props.collapsed ? item.label : undefined"
            :block="!collapsed"
            :color="isActive(versionPath(item.to), item.match) ? 'primary' : 'neutral'"
            :to="versionPath(item.to)"
            variant="ghost"
            :class="isMobileExpanded
              ? 'h-14 rounded-2xl justify-center px-3'
              : collapsed
                ? '!flex size-11 shrink-0 rounded-full justify-center px-0'
                : 'h-11 rounded-xl justify-start px-3'"
            :ui="{
              base: getNavButtonClass(versionPath(item.to), item.match)
            }"
            @click="emit('select')"
          >
            <span
              class="flex items-center gap-3"
              :class="isMobileExpanded ? 'w-full' : collapsed ? 'justify-center' : ''"
            >
              <UIcon
                :name="item.icon"
                class="shrink-0"
                :class="isMobileExpanded ? 'size-6' : 'size-5'"
              />

              <span
                v-if="!collapsed"
                class="truncate"
                :class="isMobileExpanded ? 'text-base font-medium' : 'text-sm'"
              >
                {{ item.label }}
              </span>
            </span>
          </UButton>
        </div>
      </div>
    </div>

    <div
      class="border-t border-default p-3"
      :class="isMobileExpanded ? 'px-3 pb-6 pt-4' : ''"
    >
      <NuxtLink
        aria-label="Open customer profile"
        class="group flex items-center gap-3 p-3 transition"
        :class="[
          isMobileExpanded ? 'justify-center text-center' : collapsed ? 'mx-auto size-11 justify-center rounded-full px-0' : ''
        ]"
        :to="versionPath('/customer/profile')"
        @click="emit('select')"
      >
        <div
          class="flex shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-default bg-default/80"
          :class="isMobileExpanded ? 'size-14' : 'size-11'"
        >
          <span
            class="font-semibold"
            :class="[isProfileActive ? 'text-primary' : 'text-highlighted', isMobileExpanded ? 'text-base' : 'text-sm']"
          >
            {{ customerInitials }}
          </span>
        </div>

        <div
          v-if="!collapsed"
          class="min-w-0"
        >
          <p
            class="truncate font-semibold"
            :class="[isProfileActive ? 'text-primary' : 'text-highlighted', isMobileExpanded ? 'text-base' : 'text-sm']"
          >
            {{ userCompany }}
          </p>
          <p
            class="truncate"
            :class="[isProfileActive ? 'text-primary/80' : 'text-muted', isMobileExpanded ? 'mt-1 text-sm' : 'text-xs']"
          >
            {{ userName }}
          </p>
        </div>
      </NuxtLink>
    </div>
  </div>
</template>
