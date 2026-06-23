<script setup lang="ts">
import { computed } from 'vue'
import {
  isWorkspaceNavItemActive,
  type WorkspaceNavSection
} from '~/constants/staff-workspace'

const props = withDefaults(defineProps<{
  sections: WorkspaceNavSection[]
  identity: {
    name: string
    subtitle: string
  }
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

const identityInitials = computed(() => {
  return props.identity.name
    .split(' ')
    .map(part => part.charAt(0))
    .join('')
    .slice(0, 2)
    .toUpperCase()
})

function isActive(to: string, match: 'exact' | 'prefix') {
  return isWorkspaceNavItemActive({ id: to, label: to, to, icon: '', match }, route.path)
}

function getNavButtonClass(to: string, match: 'exact' | 'prefix') {
  const active = isActive(to, match)

  if (active) {
    return 'border border-primary/20 bg-primary/12 text-primary shadow-sm hover:bg-primary/12'
  }

  return 'border border-transparent text-default hover:bg-default'
}
</script>

<template>
  <div class="flex h-full flex-col">
    <div
      class="border-b border-default px-4 py-4"
      :class="isMobileExpanded ? 'px-3 py-6' : ''"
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

      <div
        class="mt-4 flex items-center gap-3"
        :class="isMobileExpanded ? 'flex-col justify-center text-center' : collapsed ? 'justify-center' : ''"
      >
        <div
          class="flex shrink-0 items-center justify-center bg-primary/10 font-semibold text-primary"
          :class="isMobileExpanded ? 'size-14 rounded-3xl text-base' : 'size-11 rounded-2xl text-sm'"
        >
          {{ identityInitials }}
        </div>

        <div
          v-if="!collapsed"
          class="min-w-0"
        >
          <p
            class="truncate font-semibold text-highlighted"
            :class="isMobileExpanded ? 'text-base' : 'text-sm'"
          >
            {{ identity.name }}
          </p>
          <p
            class="text-muted"
            :class="isMobileExpanded ? 'mt-1 text-sm leading-6' : 'text-xs leading-5'"
          >
            {{ identity.subtitle }}
          </p>
        </div>
      </div>
    </div>

    <div
      class="flex-1 px-3 py-4"
      :class="isMobileExpanded ? 'overflow-y-auto px-3 py-5 pb-28' : collapsed ? 'overflow-hidden px-0' : 'overflow-hidden'"
    >
      <div
        v-for="section in sections"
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
          :class="collapsed ? 'flex flex-col items-center' : ''"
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
              :class="isMobileExpanded ? 'w-full justify-center' : collapsed ? 'justify-center' : ''"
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
  </div>
</template>
