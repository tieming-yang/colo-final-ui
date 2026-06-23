<script setup lang="ts">
defineProps<{
  title: string
}>()
</script>

<template>
  <div class="space-y-2">
    <h1 class="text-3xl font-semibold text-highlighted sm:text-4xl">
      {{ title }}
    </h1>
  </div>
</template>
