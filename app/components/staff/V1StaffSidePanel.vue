<script setup lang="ts">
import {
  ADMIN_SIDEBAR_SECTIONS,
  SETTINGS_SIDEBAR_SECTIONS,
  isWorkspaceNavItemActive
} from '~/constants/staff-workspace'
import { useAuthStore } from '~/stores/auth'
import { stripVersionPrefix } from '~/utils/versionPath'

const props = defineProps<{
  open: boolean
  variant: 'admin' | 'settings'
}>()

const emit = defineEmits<{
  close: []
}>()

const route = useRoute()
const authStore = useAuthStore()

const sections = computed(() => {
  return props.variant === 'settings' ? SETTINGS_SIDEBAR_SECTIONS : ADMIN_SIDEBAR_SECTIONS
})
// Fall back to a sensible label when the user isn't loaded yet (e.g. SSR
// pre-hydration, /admin pages opened before auth restore completes). The
// signed-in name + role come from the auth store, not a fake team blob.
const identity = computed(() => {
  const userName = authStore.user?.name ?? 'ColoAgents Ops'
  const userRole = authStore.user?.role ?? null
  if (props.variant === 'settings') {
    return {
      name: 'Platform Control',
      subtitle: 'Keys, jobs, backups, and security'
    }
  }
  return {
    name: userName,
    subtitle: userRole
      ? `Signed in as ${userRole}`
      : 'Customer queue, approvals, billing, and platform control'
  }
})
const initials = computed(() => {
  return identity.value.name
    .split(' ')
    .map(part => part.charAt(0))
    .join('')
    .slice(0, 2)
    .toUpperCase()
})
const unversionedPath = computed(() => stripVersionPrefix(route.path))

function navigateTo(to: string) {
  emit('close')
  useRouter().push(versionPath(to))
}

function isActive(to: string, match: 'exact' | 'prefix') {
  return isWorkspaceNavItemActive({ id: to, label: to, to, icon: '', match }, unversionedPath.value)
}
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <button
        v-if="props.open"
        aria-label="Close navigation"
        class="fixed inset-0 z-[60] bg-black/50 backdrop-blur-sm"
        @click="emit('close')"
      />
    </Transition>

    <Transition
      enter-active-class="transition duration-250 ease-out"
      enter-from-class="-translate-x-full"
      enter-to-class="translate-x-0"
      leave-active-class="transition duration-200 ease-in"
      leave-from-class="translate-x-0"
      leave-to-class="-translate-x-full"
    >
      <aside
        v-if="props.open"
        class="fixed inset-y-0 left-0 z-[70] flex w-[288px] max-w-[85vw] flex-col border-r border-border bg-card shadow-2xl"
      >
        <div class="border-b border-border p-4">
          <div class="flex items-center gap-3">
            <div class="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/15 text-sm font-bold text-primary">
              {{ initials }}
            </div>
            <div class="min-w-0">
              <p class="truncate text-sm font-semibold text-foreground">
                {{ identity.name }}
              </p>
              <p class="truncate text-xs text-muted-foreground">
                {{ identity.subtitle }}
              </p>
            </div>
            <button
              aria-label="Close navigation"
              class="ml-auto shrink-0 rounded-lg p-1.5 transition-colors hover:bg-accent"
              @click="emit('close')"
            >
              <Icon
                class="h-4 w-4 text-muted-foreground"
                name="lucide:x"
              />
            </button>
          </div>

          <div class="mt-4">
            <AppLogo class="h-7 w-auto" />
          </div>
        </div>

        <nav class="flex-1 space-y-5 overflow-y-auto p-3">
          <div
            v-for="section in sections"
            :key="section.id"
          >
            <p class="mb-1.5 px-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              {{ section.label }}
            </p>
            <ul class="space-y-0.5">
              <li
                v-for="item in section.items"
                :key="item.id"
              >
                <button
                  class="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors"
                  :class="isActive(item.to, item.match)
                    ? 'bg-primary/12 text-primary'
                    : 'text-foreground/80 hover:bg-accent hover:text-foreground'"
                  @click="navigateTo(item.to)"
                >
                  <UIcon
                    :name="item.icon"
                    class="size-4 shrink-0"
                    :class="isActive(item.to, item.match) ? 'text-primary' : 'text-muted-foreground'"
                  />
                  {{ item.label }}
                </button>
              </li>
            </ul>
          </div>
        </nav>

        <div class="border-t border-border p-3">
          <p class="text-center text-[11px] text-muted-foreground">
            ColoAgents {{ props.variant === 'settings' ? 'platform' : 'ops' }} v1
          </p>
        </div>
      </aside>
    </Transition>
  </Teleport>
</template>
