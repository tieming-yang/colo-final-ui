<script lang="ts" setup>
const rows = 14
const cols = 30
const centerX = 15.5
const centerY = 7.5

// Calculate distance-based delays for the ripple effect
const getDelay = (r: number, c: number) => {
  const dist = Math.sqrt((r - centerY) ** 2 + (c - centerX) ** 2)
  return `${(dist * 0.18).toFixed(2)}s`
}
</script>

<template>
  <svg
    id="hero-background-grid"
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 935 425"
    class="absolute -left-2 -top-14 -z-10 w-full opacity-60 pointer-events-none select-none"
    style="mask-image: linear-gradient(black 30%, transparent 95%);"
  >
    <g class="grid-group">
      <template v-for="i in rows" :key="`row-${i}`">
        <path
          v-for="j in cols"
          :key="`col-${j}`"
          fill="currentColor"
          class="grid-item-animated text-gray-500/20"
          :d="`M${(j - 1) * 32 + 5},${(i - 1) * 32 + 10}l1.806,-2.951l-5,2.951l3.936,1.049l-0.742,-1.049z`"
          :style="{
            animationDelay: getDelay(i, j),
            transformBox: 'fill-box',
            transformOrigin: 'center'
          }"
        />
      </template>
    </g>
  </svg>
</template>

<style scoped>
@keyframes ripple {
  0%, 100% {
    opacity: 0.12;
    transform: scale(1) rotate(0deg);
    color: rgba(156, 163, 175, 0.2);
  }
  30% {
    opacity: 0.55;
    transform: scale(1.8) rotate(90deg);
    color: #4a90e2; /* Accent brand color */
  }
  60% {
    opacity: 0.3;
    transform: scale(1.1) rotate(180deg);
    color: #b8d4f0;
  }
}

.grid-item-animated {
  animation: ripple 10s infinite ease-in-out;
}
</style>
