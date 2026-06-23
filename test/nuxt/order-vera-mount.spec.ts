// frontend-vue/test/nuxt/order-vera-mount.spec.ts
import { describe, it, expect, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { ref } from 'vue'

// Mock useOrderChatMachine to a deterministic minimum (useOrderVera consumes it)
vi.mock('~/composables/useOrderChatMachine', () => ({
  useOrderChatMachine: () => ({
    messages: ref([]),
    reset: vi.fn(),
    setIntent: vi.fn(),
    setRentChoice: vi.fn(),
    currentPhase: ref('intent'),
  }),
}))

// Mock useVera to avoid real network + isolate this test from useVera internals
vi.mock('~/composables/useVera', () => ({
  useVera: () => ({
    messages: ref([]),
    pending: ref(false),
    error: ref(null),
    popupRefs: ref([]),
    send: vi.fn(),
    clear: vi.fn(),
  }),
}))

// Stub ChatShell + designer state-machine child components so the test
// stays focused on the overlay mount.
const stubs = {
  ChatShell: { template: '<div data-testid="chat-shell"><slot /><slot name="header-center"/><slot name="header-right"/><slot name="messages"/></div>' },
  ChatRunningQuoteBar: { template: '<div />' },
  ChatStepRenderer: { template: '<div />' },
  UiButton: { template: '<button><slot/></button>' },
  Icon: { template: '<span />' },
}

describe('/order page Vera mount', () => {
  it('mounts <PersonasVeraOverlay /> as a sibling of <ChatShell>', async () => {
    const OrderPage = (await import('~/pages/order/index.vue')).default
    const wrapper = mount(OrderPage, { global: { stubs } })
    await flushPromises()

    // ChatShell stub rendered
    expect(wrapper.find('[data-testid="chat-shell"]').exists()).toBe(true)

    // PersonaShell (inside VeraOverlay) renders the collapsed bubble with this aria-label.
    // This proves VeraOverlay mounted and its internal PersonaShell rendered.
    expect(wrapper.find('[aria-label="Open Vera chat"]').exists()).toBe(true)
  })
})
