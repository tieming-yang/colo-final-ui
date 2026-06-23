<script setup lang="ts">
const props = withDefaults(defineProps<{
  collapsed?: boolean
}>(), {
  collapsed: false
})

const emit = defineEmits<{
  toggle: []
}>()

const { labelDownloaded, downloadLabel } = useOnboarding()

const items = computed(() => [
  {
    id: 1,
    title: 'Download shipping label',
    status: labelDownloaded.value ? 'completed' : 'pending',
    description: labelDownloaded.value
      ? 'Label downloaded — print and attach to the box.'
      : 'Download, print, and attach to the box.'
  },
  { id: 2, title: 'Server delivered', status: 'pending', description: 'Waiting for carrier.' },
  { id: 3, title: 'Technician inspection', status: 'pending', description: 'We check for physical damage.' },
  { id: 4, title: 'Racking & Power', status: 'pending', description: 'Mounting to the cabinet.' },
  { id: 5, title: 'IPMI credentials', status: 'pending', description: 'Configure your remote access.' },
  { id: 6, title: 'Server online', status: 'pending', description: 'All systems go.' }
])

const completedCount = computed(() => {
  return items.value.filter(item => item.status === 'completed').length
})
</script>

<template>
  <div class="rounded-[1.5rem] border border-amber-400/52 bg-amber-500/16 shadow-[0_18px_46px_rgba(245,158,11,0.16)] backdrop-blur-sm">
    <button
      class="flex w-full items-start justify-between gap-4 rounded-[1.5rem] px-5 py-4 text-left transition hover:bg-amber-500/14"
      type="button"
      @click="emit('toggle')"
    >
      <div class="min-w-0">
        <p class="text-[11px] font-semibold uppercase tracking-[0.16em] text-amber-100/90">
          Onboarding
        </p>
        <h2 class="mt-1 text-lg font-semibold tracking-tight text-foreground">
          Onboarding checklist
        </h2>
        <p class="mt-1 text-sm text-amber-50/92">
          {{ completedCount }} of {{ items.length }} steps completed. Keep this pinned while you work through shipping, rack prep, and access setup.
        </p>
      </div>

      <div class="flex shrink-0 items-center gap-3">
        <span class="rounded-full border border-amber-300/45 bg-background/80 px-3 py-1 text-xs font-medium text-amber-50">
          {{ props.collapsed ? 'Collapsed' : 'Expanded' }}
        </span>
        <div class="flex size-9 items-center justify-center rounded-full border border-amber-300/45 bg-background/80 text-amber-50">
          <Icon
            :name="props.collapsed ? 'lucide:chevron-down' : 'lucide:chevron-up'"
            class="h-4 w-4"
          />
        </div>
      </div>
    </button>

    <Transition
      enter-active-class="transition-all duration-200 ease-out"
      enter-from-class="max-h-0 translate-y-2 opacity-0"
      enter-to-class="max-h-[48rem] translate-y-0 opacity-100"
      leave-active-class="transition-all duration-150 ease-in"
      leave-from-class="max-h-[48rem] translate-y-0 opacity-100"
      leave-to-class="max-h-0 translate-y-2 opacity-0"
    >
      <div
        v-if="!props.collapsed"
        class="overflow-hidden border-t border-amber-300/24 px-5 pb-5 pt-4"
      >
        <ul class="space-y-5">
          <li
            v-for="(item, index) in items"
            :key="item.id"
            class="flex gap-4"
          >
            <div class="flex flex-col items-center">
              <div
                class="flex h-8 w-8 items-center justify-center rounded-full border-2 transition-colors duration-300"
                :class="item.status === 'completed'
                  ? 'border-green-500 bg-green-500/10 text-green-500'
                  : 'border-muted-foreground/30 bg-background text-muted-foreground/50'"
              >
                <Icon
                  v-if="item.status === 'completed'"
                  name="lucide:check"
                  class="h-4 w-4"
                />
                <span
                  v-else
                  class="text-xs font-semibold"
                >
                  {{ index + 1 }}
                </span>
              </div>
              <div
                v-if="index !== items.length - 1"
                class="mt-2 h-full w-px bg-border"
              />
            </div>
            <div class="pb-5">
              <h4
                class="font-medium transition-colors duration-300"
                :class="item.status === 'completed' ? 'text-green-500' : 'text-foreground'"
              >
                {{ item.title }}
              </h4>
              <p class="mt-1 text-sm text-muted-foreground">
                {{ item.description }}
              </p>

              <div
                v-if="item.id === 1"
                class="mt-3"
              >
                <UiButton
                  v-if="!labelDownloaded"
                  size="sm"
                  @click.stop="downloadLabel"
                >
                  <Icon
                    name="lucide:download"
                    class="mr-1.5 h-4 w-4"
                  />
                  Download Label
                </UiButton>
                <div
                  v-else
                  class="flex items-center gap-2 text-sm font-medium text-green-500"
                >
                  <Icon
                    name="lucide:check-circle-2"
                    class="h-4 w-4"
                  />
                  Label downloaded
                </div>
              </div>
              <div
                v-if="item.id === 5"
                class="mt-3"
              >
                <UiButton
                  size="sm"
                  variant="outline"
                  @click.stop
                >
                  Set Credentials
                </UiButton>
              </div>
            </div>
          </li>
        </ul>
      </div>
    </Transition>
  </div>
</template>
