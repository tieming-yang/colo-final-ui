// frontend-vue/app/composables/useSseStream.ts
//
// SSE block reader for Vera's /api/chat stream — Vue/TS mirror of
// frontend/src/lib/sse.js (the React tree's reader, live on .199 since
// 2026-05-08). Same wire format, same caller contract: pass a Response.body
// and a per-block handler, returns when the stream is exhausted or a
// `kind: 'done'` block arrives.
//
// Block shape (verified on .241 + .199):
//   data: {"type":"block","kind":"text","payload":{"text":"…"}}\n\n
//   data: {"type":"block","kind":"brain_resolved","payload":{"brand":"…"}}\n\n
//   data: {"type":"block","kind":"tool_use","payload":{"name":"…","arguments":{...},"id":"…"}}\n\n
//   data: {"type":"block","kind":"done","payload":{}}\n\n
//
// Malformed frames are silently skipped (a bad frame doesn't poison the
// stream). The reader is always cancelled on exit, including on exceptions
// thrown by `onBlock`.

import type { VeraBlockKind } from '~/types/personas'

export interface VeraSseBlock {
  type?: string
  /** Documented kinds via VeraBlockKind; `string` fallback keeps the
   *  reader forward-compatible with new kinds the backend may add. */
  kind?: VeraBlockKind | string
  payload?: any
}

export async function readSseBlocks(
  body: ReadableStream<Uint8Array> | null,
  onBlock: (block: VeraSseBlock) => void,
): Promise<void> {
  if (!body) return
  const reader = body.getReader()
  const decoder = new TextDecoder()
  let buf = ''
  let stopped = false
  try {
    while (!stopped) {
      const { value, done } = await reader.read()
      if (done) break
      buf += decoder.decode(value, { stream: true })
      let sep: number
      while ((sep = buf.indexOf('\n\n')) !== -1) {
        const frame = buf.slice(0, sep)
        buf = buf.slice(sep + 2)
        const block = parseFrame(frame)
        if (block) {
          onBlock(block)
          if (block.kind === 'done') {
            stopped = true
            break
          }
        }
      }
    }
    // Flush any trailing buffer (server might not send the final \n\n).
    if (!stopped) {
      buf += decoder.decode()
      if (buf.trim()) {
        const block = parseFrame(buf)
        if (block) onBlock(block)
      }
    }
  }
  finally {
    try { await reader.cancel() }
    catch { /* swallow — reader may already be done */ }
  }
}

/** Aggregated chat reply: text concatenated from all `kind:'text'` blocks
 *  plus the list of `kind:'popup_ref'` payloads. Other SSE block kinds
 *  (status, brain_resolved, tool_use, …) are silently dropped — no
 *  current consumer reads them. */
export interface CollectedReply {
  text: string
  popupRefs: unknown[]
}

/** Drain an /api/chat SSE Response into a single aggregated reply. Shared
 *  by useVera.send() (text + popupRefs surfaced to VeraOverlay) and
 *  useOrderChatMachine.askQuestion() (text only — popupRefs discarded).
 *  Caller is responsible for status / ok checks; this only consumes the
 *  body. */
export async function collectChatReply(r: Response): Promise<CollectedReply> {
  const parts: string[] = []
  const popupRefs: unknown[] = []
  await readSseBlocks(r.body, (block) => {
    if (block.kind === 'text' && typeof block.payload?.text === 'string') {
      parts.push(block.payload.text)
    }
    else if (block.kind === 'popup_ref') {
      popupRefs.push(block.payload)
    }
  })
  return { text: parts.join(''), popupRefs }
}

function parseFrame(frame: string): VeraSseBlock | null {
  // SSE frames are line-oriented; data: may repeat across lines but our
  // backend always emits a single `data: <json>\n\n`. Be defensive: find
  // the first `data:` line in the frame.
  const line = frame.split('\n').find(l => l.startsWith('data:'))
  if (!line) return null
  const json = line.slice(5).trim()
  if (!json) return null
  try {
    return JSON.parse(json) as VeraSseBlock
  }
  catch {
    return null
  }
}
