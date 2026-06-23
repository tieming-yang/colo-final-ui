import { defineStore } from 'pinia'

export interface CharlesMessage {
  id: string
  role: 'charles' | 'user'
  text: string
  timestamp: string
}

export const useCharlesChatStore = defineStore('charlesChat', {
  state: () => ({
    messages: [] as CharlesMessage[],
    streamingReply: '',
    pending: false,
    error: null as string | null,
    activeController: null as AbortController | null,
  }),

  actions: {
    appendUser(text: string) {
      this.messages.push({
        id: crypto.randomUUID(),
        role: 'user',
        text,
        timestamp: new Date().toISOString(),
      })
    },
    appendCharles(text: string) {
      this.messages.push({
        id: crypto.randomUUID(),
        role: 'charles',
        text,
        timestamp: new Date().toISOString(),
      })
      this.streamingReply = ''
    },
    appendChunk(chunk: string) {
      this.streamingReply += chunk
    },
    setPending(v: boolean) {
      this.pending = v
    },
    setError(msg: string | null) {
      this.error = msg
    },
    setActiveController(c: AbortController | null) {
      this.activeController = c
    },
    clear() {
      this.messages = []
      this.streamingReply = ''
      this.error = null
    },
  },
})
