import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useVera } from '~/composables/useVera'
import { useVeraChatStore } from '~/stores/veraChat'
import { clearGuestSession } from '~/composables/useGuestSession'

// Backend /api/chat returns text/event-stream since the 2-engine rebuild
// (2026-05-08). useVera now uses global fetch + readSseBlocks; the guest
// session minting still uses $fetch under the hood (useGuestSession), so
// we stub BOTH:
//
//   $fetch  → /api/guest/session returns a fake guest session (JSON)
//   fetch   → /api/chat returns a streamed SSE Response built from the
//             test-queued block list.
//
// Tests queue either a list of SseBlock objects (the happy path) or a
// status code (the 401 retry path).

const guestSession = {
  jwt: 'test-guest-jwt',
  customer_id: 'test-cust',
  expires_at: new Date(Date.now() + 86_400_000).toISOString(),
}

interface SseBlock {
  type?: string
  kind?: string
  payload?: any
}

type ChatQueueItem =
  | { kind: 'sse', blocks: SseBlock[], status?: number }
  | { kind: 'status', status: number, body?: string }

const chatQueue: ChatQueueItem[] = []

function queueSseBlocks(blocks: SseBlock[], status = 200): void {
  chatQueue.push({ kind: 'sse', blocks, status })
}

function queueStatus(status: number, body = ''): void {
  chatQueue.push({ kind: 'status', status, body })
}

/** Build a Response whose body is a single-chunk SSE stream. */
function makeSseResponse(blocks: SseBlock[], status = 200): Response {
  const wire = blocks.map(b => `data: ${JSON.stringify(b)}\n\n`).join('')
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(new TextEncoder().encode(wire))
      controller.close()
    },
  })
  return new Response(stream, {
    status,
    headers: { 'Content-Type': 'text/event-stream' },
  })
}

const mock$fetch = vi.fn((url: string) => {
  if (typeof url === 'string' && url.includes('/api/guest/session')) {
    return Promise.resolve(guestSession)
  }
  return Promise.reject(new Error(`unmocked $fetch ${url}`))
})
vi.stubGlobal('$fetch', mock$fetch)

const mockFetch = vi.fn((url: string, _init?: RequestInit) => {
  if (typeof url === 'string' && url.includes('/api/chat')) {
    const next = chatQueue.shift()
    if (!next) return Promise.reject(new Error(`no chat response queued for ${url}`))
    if (next.kind === 'sse') {
      return Promise.resolve(makeSseResponse(next.blocks, next.status ?? 200))
    }
    return Promise.resolve(new Response(next.body ?? '', { status: next.status }))
  }
  return Promise.reject(new Error(`unmocked fetch ${url}`))
})
vi.stubGlobal('fetch', mockFetch)

describe('useVera (SSE)', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    mock$fetch.mockClear()
    mockFetch.mockClear()
    chatQueue.length = 0
    // The guest session module memoizes _cached across calls (Fix 6).
    // Reset it between tests so each `send()` exercises the mint path.
    clearGuestSession()
  })

  it('send() appends user message + Vera response assembled from SSE text blocks', async () => {
    queueSseBlocks([
      { type: 'block', kind: 'status', payload: { state: 'brain_active', brand: 'oss-qwen3-30b', engine: 'vera' } },
      { type: 'block', kind: 'brain_resolved', payload: { brand: 'oss-qwen3-30b' } },
      { type: 'block', kind: 'text', payload: { text: 'Hi! ' } },
      { type: 'block', kind: 'text', payload: { text: 'How can I help?' } },
      { type: 'block', kind: 'done', payload: {} },
    ])

    const { send } = useVera()
    await send('Hello Vera')

    const store = useVeraChatStore()
    expect(store.messages).toHaveLength(2)
    expect(store.messages[0].role).toBe('user')
    expect(store.messages[0].text).toBe('Hello Vera')
    expect(store.messages[1].role).toBe('vera')
    expect(store.messages[1].text).toBe('Hi! How can I help?')

    // Confirm the underlying fetch was called against /api/chat with the
    // user's message in the JSON body.
    const chatCall = mockFetch.mock.calls.find(c => String(c[0]).includes('/api/chat'))
    expect(chatCall).toBeTruthy()
    const init = chatCall![1] as RequestInit
    expect(init.method).toBe('POST')
    expect(JSON.parse(String(init.body))).toEqual({ message: 'Hello Vera' })
  })

  it('send() captures popup_refs from popup_ref SSE blocks', async () => {
    queueSseBlocks([
      { type: 'block', kind: 'text', payload: { text: 'Please confirm.' } },
      { type: 'block', kind: 'popup_ref', payload: { kind: 'confirm_install', label_id: 'COLO-1048' } },
      { type: 'block', kind: 'done', payload: {} },
    ])

    const { send, popupRefs } = useVera()
    await send('Hi')

    expect(popupRefs.value).toHaveLength(1)
    expect((popupRefs.value[0] as any).kind).toBe('confirm_install')
  })

  it('send() sets error on non-2xx', async () => {
    queueStatus(500, 'boom')
    const { send, error } = useVera()
    await expect(send('hi')).rejects.toThrow()
    expect(error.value).toContain('500')
  })

  it('send() retries once on 401 when no real user token (guest path)', async () => {
    // First call: 401. Second call: success.
    queueStatus(401, 'expired guest')
    queueSseBlocks([
      { type: 'block', kind: 'text', payload: { text: 'retried' } },
      { type: 'block', kind: 'done', payload: {} },
    ])

    const { send } = useVera()
    await send('hi')

    // Exactly two /api/chat calls — the retry-once contract.
    const chatCalls = mockFetch.mock.calls.filter(c => String(c[0]).includes('/api/chat'))
    expect(chatCalls.length).toBe(2)

    const store = useVeraChatStore()
    expect(store.messages[1].text).toBe('retried')

    // Guest session was re-minted between attempts.
    const guestMintCalls = mock$fetch.mock.calls.filter(c => String(c[0]).includes('/api/guest/session'))
    expect(guestMintCalls.length).toBeGreaterThanOrEqual(2)
  })

  it('clear() resets the store', async () => {
    queueSseBlocks([
      { type: 'block', kind: 'text', payload: { text: 'a' } },
      { type: 'block', kind: 'done', payload: {} },
    ])
    const { send, clear } = useVera()
    await send('test')
    const store = useVeraChatStore()
    expect(store.messages.length).toBe(2)
    clear()
    expect(store.messages.length).toBe(0)
  })

  it('attaches a guest JWT via /api/guest/session when sending without a real user token', async () => {
    queueSseBlocks([
      { type: 'block', kind: 'text', payload: { text: 'ok' } },
      { type: 'block', kind: 'done', payload: {} },
    ])
    const { send } = useVera()
    await send('hi')

    // Guest session was minted at least once.
    const guestCalls = mock$fetch.mock.calls.filter(c => String(c[0]).includes('/api/guest/session'))
    expect(guestCalls.length).toBeGreaterThanOrEqual(1)

    // /api/chat went out with a Bearer header.
    const chatCall = mockFetch.mock.calls.find(c => String(c[0]).includes('/api/chat'))
    const headers = (chatCall?.[1] as RequestInit)?.headers as Record<string, string>
    expect(headers?.Authorization).toBe(`Bearer ${guestSession.jwt}`)
  })
})
