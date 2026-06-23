import { defineStore } from 'pinia'

export interface VeraMessage {
  id: string
  role: 'vera' | 'user'
  text: string
  thinking?: string
  toolUsed?: string | null
  popupRefs?: unknown[]
  timestamp: string
}

export const useVeraChatStore = defineStore('veraChat', {
  state: () => ({
    messages: [] as VeraMessage[],
    popupRefs: [] as unknown[],
    pending: false,
    error: null as string | null,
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
    appendVera(reply: { text: string; thinking?: string; toolUsed?: string | null; popupRefs?: unknown[] }) {
      this.messages.push({
        id: crypto.randomUUID(),
        role: 'vera',
        text: reply.text,
        thinking: reply.thinking,
        toolUsed: reply.toolUsed,
        popupRefs: reply.popupRefs,
        timestamp: new Date().toISOString(),
      })
      if (reply.popupRefs?.length) {
        this.popupRefs = reply.popupRefs
      }
    },
    setPending(v: boolean) {
      this.pending = v
    },
    setError(msg: string | null) {
      this.error = msg
    },
    clear() {
      this.messages = []
      this.popupRefs = []
      this.error = null
    },
  },
})
