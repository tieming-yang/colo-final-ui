import { computed } from 'vue'
import { useAdamChatStore } from '~/stores/adamChat'
import { useAuthStore } from '~/stores/auth'
import { useApiFetch } from '~/composables/useApiFetch'

interface AdamResponse {
  persona: 'adam'
  text: string
  tool_used: string | null
  stop_reason: string
  input_tokens: number
  output_tokens: number
  popup_refs: unknown[]
  thinking: string
  admin_id: string
}

export function useAdam() {
  const store = useAdamChatStore()
  const { apiFetch } = useApiFetch()

  const messages = computed(() => store.messages)
  const popupRefs = computed(() => store.popupRefs)
  const pending = computed(() => store.pending)
  const error = computed(() => store.error)

  async function send(message: string) {
    if (!message.trim()) return

    store.setError(null)  // clear any previous error before new attempt

    // Pre-flight role gate — backend also enforces this, but failing early
    // saves a round-trip + gives a clearer error message.
    const auth = useAuthStore()
    if (auth.role !== 'owner') {
      const err = new Error('Adam mode requires owner role')
      store.setError(err.message)
      throw err
    }

    store.appendUser(message)
    store.setPending(true)
    try {
      const r = await apiFetch<AdamResponse>('/api/system/chat', {
        method: 'POST',
        body: { message },
      })
      store.appendAdam({
        text: r.text,
        thinking: r.thinking,
        toolUsed: r.tool_used,
        popupRefs: r.popup_refs,
      })
    }
    catch (e: any) {
      const msg = e?.data?.detail || e?.message || 'Failed to reach Adam'
      store.setError(msg)
      throw e
    }
    finally {
      store.setPending(false)
    }
  }

  function clear() {
    store.clear()
  }

  function dismissPopup(predicate: (popup: unknown) => boolean) {
    store.popupRefs = store.popupRefs.filter(p => !predicate(p))
  }

  return { messages, popupRefs, pending, error, send, clear, dismissPopup }
}
