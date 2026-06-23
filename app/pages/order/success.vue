<script setup lang="ts">
import { onMounted } from 'vue'

definePageMeta({ layout: 'v1' })

const router = useRouter()
const { setRole } = usePrototypeRole()

onMounted(() => {
  // After order completion, the user becomes a customer
  setTimeout(() => {
    setRole('customer')
    router.push('/customer')
  }, 3000)
})
</script>

<template>
  <div class="h-screen w-full flex items-center justify-center bg-background p-4">
    <div class="max-w-md w-full text-center flex flex-col items-center gap-6">
      <div class="h-24 w-24 bg-primary text-primary-foreground rounded-full flex items-center justify-center animate-bounce">
        <Icon name="lucide:check" class="w-12 h-12" />
      </div>
      <div>
        <h1 class="text-3xl font-bold mb-2 tracking-tight">Order Confirmed!</h1>
        <p class="text-muted-foreground">Your server is being prepared. We are redirecting you to the onboarding dashboard.</p>
      </div>
      
      <div class="flex items-center gap-2 mt-4 text-sm font-medium">
        <Icon name="lucide:loader-2" class="w-4 h-4 animate-spin text-primary" />
        Loading your workspace...
      </div>
    </div>
  </div>
</template>
