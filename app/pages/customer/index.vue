<script setup lang="ts">
const router = useRouter()
onMounted(() => {
  router.replace('/customer/dashboard')
})
</script>

<template>
  <div class="p-8 text-center text-default-500">
    Loading…
  </div>
</template>
