<script setup lang="ts">
defineProps<{
  rootLabel: string
  rootTo: string
  currentLabel: string
}>()
</script>

<template>
  <nav
    aria-label="Workspace breadcrumb"
    class="flex min-w-0 items-center gap-2 text-xs font-medium tracking-[0.14em] text-dimmed"
  >
    <NuxtLink
      class="truncate transition hover:text-highlighted"
      :to="rootTo"
    >
      {{ rootLabel }}
    </NuxtLink>

    <UIcon
      class="size-3.5 shrink-0 text-dimmed/70"
      name="i-lucide-chevron-right"
    />

    <span class="truncate text-muted">
      {{ currentLabel }}
    </span>
  </nav>
</template>
