<script setup lang="ts">
/**
 * ChatBubble.vue
 * A generic container for chat messages.
 */
const props = defineProps<{
  role: 'vera' | 'user'
  avatar?: string // Optional icon name, defaults applied based on role
  timestamp?: string
}>()

const isUser = computed(() => props.role === 'user')
const defaultAvatar = computed(() => isUser.value ? 'lucide:user' : 'lucide:bot')
</script>

<template>
  <div class="group flex gap-4 w-full" :class="[isUser ? 'flex-row-reverse' : 'flex-row']">
    <!-- Avatar -->
    <div class="flex-none">
      <div 
        class="h-10 w-10 rounded-full flex items-center justify-center shadow-sm overflow-hidden"
        :class="[
          isUser 
            ? 'bg-muted text-muted-foreground' 
            : 'chat-avatar-vera bg-background border'
        ]"
      >
        <img
          v-if="!isUser"
          src="/logo-a.webp"
          alt="Vera"
          class="h-full w-full p-1.5 object-contain"
          style="transform: scaleY(-1);"
        />
        <Icon
          v-else
          :name="avatar || defaultAvatar"
          class="w-5 h-5"
        />
      </div>
    </div>

    <!-- Bubble Content -->
    <div class="flex flex-col gap-1 max-w-[85%]" :class="[isUser ? 'items-end' : 'items-start']">
      <!-- Slot for dynamic content (text or structured data) -->
      <div 
        class="px-5 py-3.5 rounded-2xl text-[15px] leading-relaxed shadow-sm chat-bubble"
        :class="[
          isUser 
            ? 'chat-bubble-user bg-primary text-primary-foreground rounded-tr-sm' 
            : 'chat-bubble-vera bg-card text-card-foreground border border-border rounded-tl-sm'
        ]"
      >
        <slot />
      </div>
      
      <!-- Timestamp (visible on hover) -->
      <div v-if="timestamp" class="text-xs text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity duration-200 px-1">
        {{ timestamp }}
      </div>
    </div>
  </div>
</template>
