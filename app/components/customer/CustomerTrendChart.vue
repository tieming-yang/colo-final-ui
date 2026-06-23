<script setup lang="ts">
import { computed } from 'vue'

type TrendPoint = {
  label: string
  recurring: number
  oneTime: number
}

const props = defineProps<{
  points: TrendPoint[]
}>()

const viewBoxWidth = 480
const viewBoxHeight = 248
const paddingX = 24
const paddingTop = 18
const paddingBottom = 42
const chartWidth = viewBoxWidth - paddingX * 2
const chartHeight = viewBoxHeight - paddingTop - paddingBottom
const baselineY = viewBoxHeight - paddingBottom
const barWidth = 34

const maxValue = computed(() => {
  const values = props.points.flatMap(point => [point.recurring, point.oneTime, point.recurring + point.oneTime])
  return Math.max(...values, 1)
})

const gridLines = [0, 0.25, 0.5, 0.75, 1]

function getX(index: number) {
  if (props.points.length <= 1) {
    return viewBoxWidth / 2
  }

  return paddingX + (index / (props.points.length - 1)) * chartWidth
}

function getY(value: number) {
  return paddingTop + chartHeight - (value / maxValue.value) * chartHeight
}

const recurringAreaPath = computed(() => {
  if (!props.points.length) {
    return ''
  }

  const points = props.points.map((point, index) => `${getX(index)} ${getY(point.recurring)}`).join(' L ')
  return `M ${getX(0)} ${baselineY} L ${points} L ${getX(props.points.length - 1)} ${baselineY} Z`
})

const recurringLinePath = computed(() => {
  if (!props.points.length) {
    return ''
  }

  return `M ${props.points.map((point, index) => `${getX(index)} ${getY(point.recurring)}`).join(' L ')}`
})

const oneTimeBars = computed(() => {
  return props.points.map((point, index) => {
    const barHeight = point.oneTime ? baselineY - getY(point.oneTime) : 0

    return {
      id: `${point.label}-bar`,
      x: getX(index) - barWidth / 2,
      y: baselineY - barHeight,
      width: barWidth,
      height: barHeight
    }
  })
})
</script>

<template>
  <div class="w-full">
    <svg
      class="h-auto w-full"
      :viewBox="`0 0 ${viewBoxWidth} ${viewBoxHeight}`"
      aria-hidden="true"
      role="img"
    >
      <line
        v-for="gridLine in gridLines"
        :key="gridLine"
        :x1="paddingX"
        :x2="viewBoxWidth - paddingX"
        :y1="paddingTop + chartHeight * gridLine"
        :y2="paddingTop + chartHeight * gridLine"
        stroke="var(--ui-border)"
        stroke-dasharray="4 6"
        stroke-linecap="round"
        stroke-opacity="0.85"
      />

      <path
        :d="recurringAreaPath"
        fill="var(--ui-primary)"
        fill-opacity="0.14"
      />

      <rect
        v-for="bar in oneTimeBars"
        :key="bar.id"
        :x="bar.x"
        :y="bar.y"
        :width="bar.width"
        :height="bar.height"
        rx="12"
        fill="var(--ui-text-dimmed)"
        fill-opacity="0.2"
      />

      <path
        :d="recurringLinePath"
        fill="none"
        stroke="var(--ui-primary)"
        stroke-linecap="round"
        stroke-linejoin="round"
        stroke-width="4"
      />

      <circle
        v-for="(point, index) in points"
        :key="point.label"
        :cx="getX(index)"
        :cy="getY(point.recurring)"
        fill="var(--ui-primary)"
        r="4.5"
      />

      <text
        v-for="(point, index) in points"
        :key="`${point.label}-label`"
        :x="getX(index)"
        :y="viewBoxHeight - 14"
        fill="var(--ui-text-muted)"
        font-size="12"
        text-anchor="middle"
      >
        {{ point.label }}
      </text>
    </svg>
  </div>
</template>
