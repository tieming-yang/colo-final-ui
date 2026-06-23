<script setup lang="ts">
const emit = defineEmits<{
  select: [question: string]
}>()

type ActionSeverity = 'neutral' | 'warning' | 'danger'

const actions = computed(() => {
  const base = [
    {
      title: 'View profile',
      subtitle: 'and account settings',
      question: 'Show me my profile and account settings',
      severity: 'neutral' as ActionSeverity
    },
    {
      title: 'Check billing',
      subtitle: 'invoices & payment',
      question: 'Show me my billing and invoices',
      severity: 'neutral' as ActionSeverity
    },
    {
      title: 'System status',
      subtitle: 'server health & metrics',
      question: 'What is the current status of my server?',
      severity: 'neutral' as ActionSeverity
    },
    {
      title: 'Open a ticket',
      subtitle: 'get help from support',
      question: 'I need to open a support ticket',
      severity: 'neutral' as ActionSeverity
    },
    {
      title: 'My services',
      subtitle: 'view active servers',
      question: 'Show me my active services',
      severity: 'neutral' as ActionSeverity
    }
  ]

  return base
})

function actionClass(severity: ActionSeverity) {
  if (severity === 'danger') {
    return 'border-rose-500/35 bg-rose-500/12 text-rose-100 hover:bg-rose-500/16'
  }

  if (severity === 'warning') {
    return 'border-amber-500/35 bg-amber-500/12 text-amber-100 hover:bg-amber-500/16'
  }

  return 'border-border bg-card/80 text-foreground hover:bg-accent/50'
}
</script>

<template>
  <div class="relative z-0 flex shrink-0 gap-2 overflow-x-auto snap-x scrollbar-none">
    <button
      v-for="action in actions"
      :key="action.title"
      class="snap-start shrink-0 rounded-xl border px-4 py-2.5 text-left transition-colors duration-150 min-w-[156px] max-w-[190px]"
      :class="actionClass(action.severity)"
      @click="emit('select', action.question)"
    >
      <p class="text-sm font-semibold leading-tight">{{ action.title }}</p>
      <p class="mt-0.5 text-xs leading-tight opacity-80">{{ action.subtitle }}</p>
    </button>
  </div>
</template>

<style scoped>
.scrollbar-none::-webkit-scrollbar {
  display: none;
}
.scrollbar-none {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>
