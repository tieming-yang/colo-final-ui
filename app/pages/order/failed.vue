<script setup lang="ts">
definePageMeta({ layout: 'v1' })

const router = useRouter()

const retry = () => {
  router.push('/order')
}
</script>

<template>
  <div class="h-screen w-full flex items-center justify-center bg-background p-4">
    <div class="max-w-md w-full text-center flex flex-col items-center gap-6">
      <div class="h-24 w-24 bg-destructive text-destructive-foreground rounded-full flex items-center justify-center animate-pulse">
        <Icon name="lucide:x" class="w-12 h-12" />
      </div>
      <div>
        <h1 class="text-3xl font-bold mb-2 tracking-tight">Payment Failed</h1>
        <p class="text-muted-foreground">Your card didn't go through. Do you want to try again or use a different one?</p>
      </div>
      
      <div class="flex items-center gap-3 mt-4">
        <UiButton variant="outline" @click="retry">Try Again</UiButton>
        <UiButton @click="retry">Different Card</UiButton>
      </div>
    </div>
  </div>
</template>
