import { computed, inject, onMounted, shallowRef } from 'vue'
import type { ComputedRef } from 'vue'
import { getActivePinia } from 'pinia'
import { useVeraChatStore } from '~/stores/veraChat'
import { postVeraStream } from '~/composables/useApiFetch'
import { ensureGuestSession } from '~/composables/useGuestSession'
import { collectChatReply } from '~/composables/useSseStream'
import { OrderPhaseKey, orderPhasePrefix, type PopupRef } from '~/types/personas'

type VeraStore = ReturnType<typeof useVeraChatStore>

export function useVera() {
  // Pinia race resolution.
  //
  // On hard refresh of /order, useVera() runs inside <PersonasVeraOverlay>'s
  // setup BEFORE the @pinia/nuxt plugin has attached the pinia instance to
  // the active app. The DEBUG capture confirmed getActivePinia() returns
  // undefined at the first computed evaluation, causing "Cannot read
  // properties of undefined (reading '_s')" inside Pinia's useStore factory.
  //
  // Strategy: capture the store into a reactive shallowRef. Try at setup
  // time if pinia is already active (the happy path used by every page
  // mounting Vera inside the v1-customer layout, where plugins settle first).
  // If pinia isn't ready yet, defer to onMounted — by then all plugins have
  // run and the store is available. Computed getters read storeRef.value
  // which is reactive: the moment the ref is set, every dependent computed
  // re-evaluates and picks up the real Pinia state.
  const storeRef = shallowRef<VeraStore | null>(null)
  if (getActivePinia()) {
    storeRef.value = useVeraChatStore()
  }
  else {
    onMounted(() => {
      if (getActivePinia() && !storeRef.value) {
        storeRef.value = useVeraChatStore()
      }
    })
  }

  /** Mutator-side store accessor for send()/clear()/dismissPopup(), which
   *  fire long after mount; Pinia is guaranteed ready by then. The
   *  storeRef.value fallback to useVeraChatStore() is belt-and-suspenders. */
  function getStore(): VeraStore {
    return storeRef.value ?? useVeraChatStore()
  }

  // Storefront/Vera chat path: anonymous visitors get a guest typ='customer'
  // JWT minted via /api/guest/session. Mint eagerly on mount so the first
  // user-sent message doesn't pay the round-trip; ensureGuestSession is a
  // no-op when a valid token is already cached. Admin chats elsewhere must
  // NOT mirror this — guest fallback is opt-in via apiFetch's third arg.
  onMounted(() => {
    ensureGuestSession().catch((e) => {
      // Backend unreachable / 5xx — the first send() will surface the real
      // error via apiFetch's catch block. Don't break mount.
      console.error('[vera guest session]', e)
    })
  })

  const messages = computed(() => storeRef.value?.messages ?? [])
  // Typed cast inside the computed so consumers don't need to wrap a second
  // computed just to assert the shape. The veraChat store types popup_refs as
  // unknown[] (Phase 1.5 predates PopupRef); narrow once at the boundary.
  const popupRefs: ComputedRef<PopupRef[]> = computed(
    () => (storeRef.value?.popupRefs as PopupRef[]) ?? [],
  )
  const pending = computed(() => storeRef.value?.pending ?? false)
  const error = computed(() => storeRef.value?.error ?? null)

  // Order page provides this via provide(OrderPhaseKey, currentPhase).
  // Other pages don't provide it; inject returns null and prefix becomes "".
  const injectedOrderPhase = inject(OrderPhaseKey, null)

  async function send(message: string) {
    if (!message.trim()) return

    const phase = injectedOrderPhase?.value
    const prefix = phase ? orderPhasePrefix(phase) : ''
    const finalText = prefix + message

    const s = getStore()
    // Append RAW message to the bubble list (user sees what they typed)
    s.appendUser(message)
    s.setPending(true)
    s.setError(null)
    try {
      // postVeraStream handles real-token + guest fallback + 401 retry.
      const r = await postVeraStream({ message: finalText }, { allowGuestFallback: true })
      if (!r.ok) {
        const text = await r.text().catch(() => '')
        throw new Error(`vera chat ${r.status}${text ? `: ${text}` : ''}`)
      }
      const reply = await collectChatReply(r)
      s.appendVera({
        text: reply.text,
        thinking: '',
        popupRefs: reply.popupRefs,
      })
    }
    catch (e: any) {
      const msg = e?.data?.detail || e?.message || 'Failed to reach Vera'
      s.setError(msg)
      throw e
    }
    finally {
      s.setPending(false)
    }
  }

  function clear() {
    getStore().clear()
  }

  function dismissPopup(predicate: (popup: unknown) => boolean) {
    const s = getStore()
    s.popupRefs = s.popupRefs.filter(p => !predicate(p))
  }

  return { messages, popupRefs, pending, error, send, clear, dismissPopup }
}
