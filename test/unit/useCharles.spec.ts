import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useCharles } from '~/composables/useCharles'
import { useCharlesChatStore } from '~/stores/charlesChat'

// We mock global fetch (not $fetch) because SSE needs ReadableStream
const mockFetch = vi.fn()
vi.stubGlobal('fetch', mockFetch)

function makeSseStream(events: string[]): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder()
  return new ReadableStream({
    start(controller) {
      for (const event of events) {
        controller.enqueue(encoder.encode(`data: ${event}\n\n`))
      }
      controller.close()
    },
  })
}

describe('useCharles', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    mockFetch.mockReset()
  })

  it('send() appends user msg, consumes SSE stream, finalizes Charles reply', async () => {
    const stream = makeSseStream([
      JSON.stringify({ type: 'block', kind: 'text', text: 'Hello ' }),
      JSON.stringify({ type: 'block', kind: 'text', text: 'world.' }),
    ])
    mockFetch.mockResolvedValueOnce({
      ok: true,
      body: stream,
    })

    const { send } = useCharles()
    await send('Hi Charles')

    const store = useCharlesChatStore()
    expect(store.messages).toHaveLength(2)
    expect(store.messages[0].role).toBe('user')
    expect(store.messages[0].text).toBe('Hi Charles')
    expect(store.messages[1].role).toBe('charles')
    expect(store.messages[1].text).toBe('Hello world.')
    expect(store.streamingReply).toBe('')  // cleared after finalize
  })

  it('send() sets error on non-ok response', async () => {
    mockFetch.mockResolvedValueOnce({ ok: false, status: 403 })
    const { send, error } = useCharles()
    await expect(send('hi')).rejects.toThrow()
    expect(error.value).toBeTruthy()
  })

  it('clear() resets the store', async () => {
    const stream = makeSseStream([
      JSON.stringify({ type: 'block', kind: 'text', text: 'a' }),
    ])
    mockFetch.mockResolvedValueOnce({ ok: true, body: stream })
    const { send, clear } = useCharles()
    await send('test')
    const store = useCharlesChatStore()
    expect(store.messages.length).toBe(2)
    clear()
    expect(store.messages.length).toBe(0)
  })
})
