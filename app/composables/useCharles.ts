import { computed } from 'vue'
import { useCharlesChatStore } from '~/stores/charlesChat'
import { useApiFetch } from '~/composables/useApiFetch'

interface SseFrame {
  type: 'block'
  kind: string                    // 'text' | 'tool_use' | etc.
  text?: string
  // other fields per kind
}

/**
 * Parse an SSE stream and yield each `data: ...` JSON payload.
 * Handles partial chunks across reads (frames may split mid-buffer).
 * Always releases the reader lock in finally to avoid stuck streams.
 */
async function* parseSseStream(stream: ReadableStream<Uint8Array>): AsyncGenerator<unknown> {
  const reader = stream.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      buffer += decoder.decode(value, { stream: true })
      // SSE frames separated by \n\n
      let idx
      while ((idx = buffer.indexOf('\n\n')) !== -1) {
        const frame = buffer.slice(0, idx)
        buffer = buffer.slice(idx + 2)
        // Each frame may have multiple lines; we care about `data:` lines.
        const dataLines = frame
          .split('\n')
          .filter(l => l.startsWith('data:'))
          .map(l => l.slice(5).trim())
        for (const data of dataLines) {
          if (!data) continue
          try {
            yield JSON.parse(data)
          }
          catch {
            // skip malformed frames
          }
        }
      }
    }
  }
  finally {
    try { reader.releaseLock() } catch { /* already released */ }
  }
}

export function useCharles() {
  const store = useCharlesChatStore()

  const messages = computed(() => store.messages)
  const streamingReply = computed(() => store.streamingReply)
  const pending = computed(() => store.pending)
  const error = computed(() => store.error)

  async function send(message: string, opts?: { bypass?: boolean }) {
    if (!message.trim()) return

    // Abort any in-flight request before starting a new one.
    if (store.activeController) {
      store.activeController.abort()
    }
    const controller = new AbortController()
    store.setActiveController(controller)

    store.appendUser(message)
    store.setPending(true)
    store.setError(null)

    try {
      const { authHeader } = useApiFetch()
      const res = await fetch('/api/admin/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeader() },
        body: JSON.stringify({ persona: 'charles', message, bypass: opts?.bypass ?? false }),
        signal: controller.signal,
      })
      if (!res.ok) {
        throw new Error(`Charles returned HTTP ${res.status}`)
      }
      if (!res.body) {
        throw new Error('Charles returned no body')
      }

      let assembled = ''
      for await (const frame of parseSseStream(res.body)) {
        const f = frame as SseFrame
        if (f.type === 'block' && f.kind === 'text' && f.text) {
          assembled += f.text
          store.appendChunk(f.text)
        }
        // Other kinds (tool_use, thinking) — surfaced in a future task
      }
      if (assembled) {
        store.appendCharles(assembled)
      }
    }
    catch (e: any) {
      if (e?.name === 'AbortError') return  // intentional cancel — silent
      const msg = e?.message || 'Failed to reach Charles'
      store.setError(msg)
      throw e
    }
    finally {
      // Clear streaming ghost text whether success, error, or abort.
      store.streamingReply = ''
      store.setPending(false)
      store.setActiveController(null)
    }
  }

  function clear() {
    store.clear()
  }

  return { messages, streamingReply, pending, error, send, clear }
}
