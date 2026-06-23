import { defineStore } from 'pinia'

export interface AdamMessage {
  id: string
  role: 'adam' | 'user'
  text: string
  thinking?: string
  toolUsed?: string | null
  popupRefs?: unknown[]
  timestamp: string
}

export const useAdamChatStore = defineStore('adamChat', {
  state: () => ({
    messages: [] as AdamMessage[],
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
    appendAdam(reply: { text: string; thinking?: string; toolUsed?: string | null; popupRefs?: unknown[] }) {
      this.messages.push({
        id: crypto.randomUUID(),
        role: 'adam',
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
