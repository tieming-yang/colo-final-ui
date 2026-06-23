<script setup lang="ts">
import { CUSTOMER_SIDEBAR_SECTIONS } from '~/constants/customer-workspace'
import { useAuthStore } from '~/stores/auth'

defineProps<{
  open: boolean
}>()

const emit = defineEmits<{
  close: []
}>()

const auth = useAuthStore()
const userName    = computed(() => auth.user?.name ?? '')
const userCompany = computed(() => auth.user?.company ?? auth.user?.email ?? '')

const customerInitials = computed(() => {
  return userName.value
    .split(' ')
    .map(part => part.charAt(0))
    .join('')
    .slice(0, 2)
    .toUpperCase()
})

function navigateTo(to: string) {
  emit('close')
  useRouter().push(versionPath(to))
}
</script>

<template>
  <Teleport to="body">
    <!-- Backdrop -->
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <button
        v-if="open"
        class="fixed inset-0 z-[60] bg-black/50 backdrop-blur-sm"
        aria-label="Close navigation"
        @click="emit('close')"
      />
    </Transition>

    <!-- Panel -->
    <Transition
      enter-active-class="transition duration-250 ease-out"
      enter-from-class="-translate-x-full"
      enter-to-class="translate-x-0"
      leave-active-class="transition duration-200 ease-in"
      leave-from-class="translate-x-0"
      leave-to-class="-translate-x-full"
    >
      <aside
        v-if="open"
        class="fixed inset-y-0 left-0 z-[70] w-[280px] max-w-[85vw] bg-card border-r border-border shadow-2xl flex flex-col"
      >
        <!-- Profile header -->
        <div class="p-4 border-b border-border flex items-center gap-3">
          <div class="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold shrink-0">
            {{ customerInitials }}
          </div>
          <div class="min-w-0">
            <p class="text-sm font-semibold text-foreground truncate">{{ userName }}</p>
            <p class="text-xs text-muted-foreground truncate">{{ userCompany }}</p>
          </div>
          <button
            class="ml-auto shrink-0 p-1.5 rounded-lg hover:bg-accent transition-colors"
            aria-label="Close navigation"
            @click="emit('close')"
          >
            <Icon name="lucide:x" class="w-4 h-4 text-muted-foreground" />
          </button>
        </div>

        <!-- Navigation sections -->
        <nav class="flex-1 overflow-y-auto p-3 space-y-5">
          <div v-for="section in CUSTOMER_SIDEBAR_SECTIONS" :key="section.id">
            <p class="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider px-2 mb-1.5">
              {{ section.label }}
            </p>
            <ul class="space-y-0.5">
              <li v-for="item in section.items" :key="item.id">
                <button
                  class="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-foreground/80 hover:bg-accent hover:text-foreground transition-colors"
                  @click="navigateTo(item.to)"
                >
                  <Icon :name="item.icon.replace('i-lucide-', 'lucide:')" class="w-4 h-4 text-muted-foreground shrink-0" />
                  {{ item.label }}
                </button>
              </li>
            </ul>
          </div>
        </nav>

        <!-- Footer -->
        <div class="p-3 border-t border-border">
          <p class="text-[11px] text-muted-foreground text-center">ColoAgents v1</p>
        </div>
      </aside>
    </Transition>
  </Teleport>
</template>
