<!-- frontend-vue/app/components/personas/PopupStack.vue -->
<script setup lang="ts">
import type { PopupRef } from '~/types/personas'
import EntityCard from './popups/EntityCard.vue'

defineProps<{ refs: PopupRef[] }>()
</script>

<template>
  <div v-if="refs.length > 0" class="space-y-2 p-3 border-t border-border">
    <EntityCard
      v-for="r in refs"
      :key="`${r.kind}-${r.id}`"
      :kind="r.kind"
      :id="r.id"
    />
  </div>
</template>
