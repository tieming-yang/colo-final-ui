<script setup lang="ts">
import { computed } from 'vue'

type DonutSegment = {
  label: string
  value: number
  color: string
}

const props = defineProps<{
  segments: DonutSegment[]
  centerLabel: string
  centerValue: string
}>()

const radius = 54
const circumference = 2 * Math.PI * radius
const total = computed(() => {
  return props.segments.reduce((sum, segment) => sum + segment.value, 0)
})

const ringSegments = computed(() => {
  let offset = 0

  return props.segments.map(segment => {
    const dash = total.value ? (segment.value / total.value) * circumference : 0
    const next = {
      ...segment,
      dashArray: `${dash} ${circumference - dash}`,
      dashOffset: -offset
    }

    offset += dash
    return next
  })
})
</script>

<template>
  <div class="relative mx-auto size-44">
    <svg
      class="size-full -rotate-90"
      viewBox="0 0 160 160"
      aria-hidden="true"
      role="img"
    >
      <circle
        cx="80"
        cy="80"
        :r="radius"
        fill="none"
        stroke="var(--ui-border-muted)"
        stroke-width="18"
      />

      <circle
        v-for="segment in ringSegments"
        :key="segment.label"
        cx="80"
        cy="80"
        :r="radius"
        fill="none"
        :stroke="segment.color"
        stroke-linecap="round"
        stroke-width="18"
        :stroke-dasharray="segment.dashArray"
        :stroke-dashoffset="segment.dashOffset"
      />
    </svg>

    <div class="absolute inset-0 flex flex-col items-center justify-center text-center">
      <p class="text-[11px] uppercase tracking-[0.18em] text-muted">
        {{ centerLabel }}
      </p>
      <p class="mt-1 text-2xl font-semibold text-highlighted">
        {{ centerValue }}
      </p>
    </div>
  </div>
</template>
