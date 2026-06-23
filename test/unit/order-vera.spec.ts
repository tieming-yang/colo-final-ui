// test/unit/order-vera.spec.ts
//
// Verifies that useVera prepends "[Order phase: <phase>]\n\n" to the API
// request body when OrderPhaseKey is injected, and sends raw text when it
// is not. Updated for SSE: useVera now calls global fetch with a JSON body
// and consumes a text/event-stream response. We stub both $fetch (used by
// the guest-session mint helper) and fetch (used by send() itself).
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { ref } from 'vue'
import { OrderPhaseKey, orderPhasePrefix } from '~/types/personas'

// --- Controlled inject stub ---
// This ref is read by the inject mock; tests set it before calling useVera().
const injectedPhase = ref<string | undefined>(undefined)
let useInjectOverride = false

vi.mock('vue', async (importOriginal) => {
  const actual = await importOriginal<typeof import('vue')>()
  return {
    ...actual,
    inject: (key: any, defaultVal?: any) => {
      if (useInjectOverride && key === OrderPhaseKey) return injectedPhase
      return actual.inject ? actual.inject(key, defaultVal) : defaultVal
    },
  }
})

// $fetch is only hit by useGuestSession when no cached session exists.
const guestSession = {
  jwt: 'phase-test-guest-jwt',
  customer_id: 'cid',
  expires_at: new Date(Date.now() + 86_400_000).toISOString(),
}
const mock$fetch = vi.fn((url: string) => {
  if (typeof url === 'string' && url.includes('/api/guest/session')) {
    return Promise.resolve(guestSession)
  }
  return Promise.reject(new Error(`unmocked $fetch ${url}`))
})
vi.stubGlobal('$fetch', mock$fetch)

// fetch hits /api/chat — we return a tiny one-block SSE stream.
function makeSseResponse(): Response {
  const wire = `data: ${JSON.stringify({ type: 'block', kind: 'text', payload: { text: 'ok' } })}\n\n` +
               `data: ${JSON.stringify({ type: 'block', kind: 'done', payload: {} })}\n\n`
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(new TextEncoder().encode(wire))
      controller.close()
    },
  })
  return new Response(stream, {
    status: 200,
    headers: { 'Content-Type': 'text/event-stream' },
  })
}

const mockFetch = vi.fn((url: string) => {
  if (typeof url === 'string' && url.includes('/api/chat')) {
    return Promise.resolve(makeSseResponse())
  }
  return Promise.reject(new Error(`unmocked fetch ${url}`))
})
vi.stubGlobal('fetch', mockFetch)

describe('useVera + injected order phase', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    mock$fetch.mockClear()
    mockFetch.mockClear()
    useInjectOverride = false
    injectedPhase.value = undefined
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('prepends "[Order phase: <phase>]\\n\\n" when OrderPhaseKey is provided', async () => {
    // Simulate provide(OrderPhaseKey, ref('rent_choice')) from an ancestor component
    useInjectOverride = true
    injectedPhase.value = 'rent_choice'

    const { useVera } = await import('~/composables/useVera')
    const { send } = useVera()

    await send('what are the basic SSDs?')

    const chatCall = mockFetch.mock.calls.find(c => String(c[0]).includes('/api/chat'))
    expect(chatCall).toBeTruthy()
    const init = chatCall![1] as RequestInit
    expect(JSON.parse(String(init.body))).toEqual({
      message: orderPhasePrefix('rent_choice') + 'what are the basic SSDs?',
    })
  })

  it('sends the raw text when OrderPhaseKey is NOT provided', async () => {
    // useInjectOverride stays false → inject returns defaultVal (null)
    const { useVera } = await import('~/composables/useVera')
    const { send } = useVera()

    await send('hello')

    const chatCall = mockFetch.mock.calls.find(c => String(c[0]).includes('/api/chat'))
    expect(chatCall).toBeTruthy()
    const init = chatCall![1] as RequestInit
    expect(JSON.parse(String(init.body))).toEqual({ message: 'hello' })
  })
})
