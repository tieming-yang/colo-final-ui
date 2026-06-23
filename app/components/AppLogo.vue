<script setup lang="ts">
defineOptions({
  inheritAttrs: false
})
</script>

<template>
  <UColorModeImage
    alt="ColoAgents"
    dark="/logo-a.webp"
    light="/logo-a.webp"
    v-bind="$attrs"
  />
</template>
