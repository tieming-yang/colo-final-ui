import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useAdam } from '~/composables/useAdam'
import { useAdamChatStore } from '~/stores/adamChat'
import { useAuthStore } from '~/stores/auth'

const mockFetch = vi.fn()
vi.stubGlobal('$fetch', mockFetch)

describe('useAdam', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    mockFetch.mockReset()
  })

  function setOwner() {
    const auth = useAuthStore()
    auth.setUser({ id: 'o1', email: 'owner@x.y', name: 'Owner', role: 'owner' })
  }

  it('send() refuses if role is not owner', async () => {
    const auth = useAuthStore()
    auth.setUser({ id: 'a1', email: 'tech@x.y', name: 'Tech', role: 'technician' })
    const { send } = useAdam()
    await expect(send('hi')).rejects.toThrow(/owner/i)
    expect(mockFetch).not.toHaveBeenCalled()
  })

  it('send() appends user + Adam reply on 200 (owner)', async () => {
    setOwner()
    mockFetch.mockResolvedValueOnce({
      persona: 'adam', text: 'System info...', tool_used: null,
      stop_reason: 'end_turn', input_tokens: 5, output_tokens: 8,
      popup_refs: [], thinking: '', admin_id: 'o1',
    })

    const { send } = useAdam()
    await send('Show system status')

    const store = useAdamChatStore()
    expect(store.messages).toHaveLength(2)
    expect(store.messages[1].role).toBe('adam')
    expect(store.messages[1].text).toBe('System info...')
    expect(mockFetch).toHaveBeenCalledWith('/api/system/chat', expect.objectContaining({
      method: 'POST',
      body: { message: 'Show system status' },
    }))
  })

  it('send() captures popup_refs', async () => {
    setOwner()
    mockFetch.mockResolvedValueOnce({
      persona: 'adam', text: 'Action needed', tool_used: null,
      stop_reason: 'end_turn', input_tokens: 1, output_tokens: 2,
      popup_refs: [{ kind: 'system_alert' }], thinking: '', admin_id: 'o1',
    })
    const { send, popupRefs } = useAdam()
    await send('hi')
    expect(popupRefs.value).toHaveLength(1)
  })

  it('clear() resets the store', async () => {
    setOwner()
    mockFetch.mockResolvedValueOnce({
      persona: 'adam', text: 'a', tool_used: null, stop_reason: 'end_turn',
      input_tokens: 1, output_tokens: 1, popup_refs: [], thinking: '', admin_id: 'o1',
    })
    const { send, clear } = useAdam()
    await send('test')
    const store = useAdamChatStore()
    expect(store.messages.length).toBe(2)
    clear()
    expect(store.messages.length).toBe(0)
  })
})
