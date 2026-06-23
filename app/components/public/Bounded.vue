<script lang="ts" setup>
defineProps<{ as?: string }>()
</script>

<template>
  <Component :is="as || 'section'" class="px-4 py-16 first:!pt-10 md:px-6 md:py-24 lg:py-28 relative">
    <div class="mx-auto w-full max-w-6xl flex flex-col items-center">
      <slot />
    </div>
  </Component>
</template>
