<script lang="ts" setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'

interface LogEntry {
  time: string
  text: string
  type: 'info' | 'warn' | 'success' | 'action'
}

const allLogs: LogEntry[] = [
  { time: '03:45:00', text: 'Scanning system health: CPU 22%, RAM 94%', type: 'info' },
  { time: '03:47:12', text: 'ALERT: MySQL memory leak detected (RAM threshold exceeded)', type: 'warn' },
  { time: '03:47:15', text: 'AI Sysadmin initiating auto-remediation protocol...', type: 'action' },
  { time: '03:47:30', text: 'Gracefully restarting service mysql...', type: 'action' },
  { time: '03:51:00', text: 'Health verification: MySQL active (running), RAM 42%', type: 'info' },
  { time: '03:51:05', text: 'RESOLVED: System stable, monitoring resumed.', type: 'success' }
]

const visibleLogs = ref<LogEntry[]>([])
const isTyping = ref(false)
const currentTypingText = ref('')
const typingIndex = ref(0)
const logIndex = ref(0)
let timer: any = null

const currentTypingLog = computed(() => {
  if (logIndex.value < allLogs.length) {
    return allLogs[logIndex.value]
  }
  return undefined
})

const typeNextChar = () => {
  const currentLog = currentTypingLog.value
  if (!currentLog) {
    // End of loop, wait 6 seconds and restart
    timer = setTimeout(startSimulation, 6000)
    return
  }

  if (typingIndex.value === 0) {
    isTyping.value = true
    currentTypingText.value = ''
  }

  if (typingIndex.value < currentLog.text.length) {
    currentTypingText.value += currentLog.text[typingIndex.value]
    typingIndex.value++
    timer = setTimeout(typeNextChar, 35) // Typing speed
  } else {
    // Finished typing line, add to visible logs
    visibleLogs.value.push({
      time: currentLog.time,
      text: currentLog.text,
      type: currentLog.type
    })
    isTyping.value = false
    typingIndex.value = 0
    logIndex.value++
    timer = setTimeout(typeNextChar, 1200) // Pause between lines
  }
}

const startSimulation = () => {
  visibleLogs.value = []
  logIndex.value = 0
  typingIndex.value = 0
  isTyping.value = false
  currentTypingText.value = ''
  if (timer) clearTimeout(timer)
  typeNextChar()
}

onMounted(() => {
  startSimulation()
})

onUnmounted(() => {
  if (timer) clearTimeout(timer)
})
</script>

<template>
  <div class="w-full max-w-lg glass-container rounded-xl bg-card border border-border shadow-2xl overflow-hidden font-mono text-xs md:text-sm text-foreground select-none">
    <!-- Terminal Header -->
    <div class="flex items-center justify-between bg-muted px-4 py-3 border-b border-border">
      <div class="flex items-center gap-1.5">
        <span class="w-3 h-3 rounded-full bg-destructive/80" />
        <span class="w-3 h-3 rounded-full bg-amber-500/80" />
        <span class="w-3 h-3 rounded-full bg-emerald-500/80" />
        <span class="text-muted-foreground text-[10px] md:text-[11px] font-bold ml-2">CLAUDE-SYSADMIN@COLO-NODE-04</span>
      </div>
      <div class="flex items-center gap-1.5">
        <span class="w-2 h-2 rounded-full bg-primary animate-pulse" />
        <span class="text-[9px] md:text-[10px] text-primary font-bold uppercase tracking-wider">IPMI Monitoring</span>
      </div>
    </div>

    <!-- Terminal Content -->
    <div class="p-5 space-y-3.5 min-h-[220px] max-h-[300px] overflow-y-auto">
      <div v-for="(log, idx) in visibleLogs" :key="idx" class="flex items-start gap-2.5">
        <span class="text-muted-foreground/60 shrink-0">[{{ log.time }}]</span>
        <span v-if="log.type === 'info'" class="text-primary">ℹ</span>
        <span v-else-if="log.type === 'warn'" class="text-destructive font-bold">⚠</span>
        <span v-else-if="log.type === 'success'" class="text-emerald-500 font-bold">✓</span>
        <span v-else-if="log.type === 'action'" class="text-brand-secondary">⚡</span>
        
        <p :class="{
          'text-foreground': log.type === 'info',
          'text-destructive font-medium': log.type === 'warn',
          'text-brand-secondary': log.type === 'action',
          'text-emerald-500 font-semibold': log.type === 'success'
        }">
          {{ log.text }}
        </p>
      </div>

      <!-- Current typing log -->
      <div v-if="isTyping && currentTypingLog" class="flex items-start gap-2.5">
        <span class="text-muted-foreground/60 shrink-0">[{{ currentTypingLog.time }}]</span>
        <span v-if="currentTypingLog.type === 'info'" class="text-primary">ℹ</span>
        <span v-else-if="currentTypingLog.type === 'warn'" class="text-destructive font-bold">⚠</span>
        <span v-else-if="currentTypingLog.type === 'action'" class="text-brand-secondary">⚡</span>
        <p :class="{
          'text-foreground': currentTypingLog.type === 'info',
          'text-destructive font-medium': currentTypingLog.type === 'warn',
          'text-brand-secondary': currentTypingLog.type === 'action'
        }">
          {{ currentTypingText }}<span class="animate-pulse bg-primary text-primary w-1.5 h-3.5 inline-block ml-0.5">|</span>
        </p>
      </div>
    </div>
  </div>
</template>
