// frontend-vue/test/nuxt/popup-stack.spec.ts
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import PopupStack from '~/components/personas/PopupStack.vue'
import EntityCard from '~/components/personas/popups/EntityCard.vue'

// Mock the apiFetch primitive used by EntityCard
const apiFetchMock = vi.fn()
vi.mock('~/composables/useApiFetch', () => ({
  useApiFetch: () => ({
    apiFetch: apiFetchMock,
    authHeader: vi.fn(() => ({})),
  }),
}))

// Stub NuxtLink so anchors render with their `to` as `href` for assertions
const NuxtLinkStub = {
  props: ['to'],
  template: '<a :href="to"><slot /></a>',
}

describe('<PopupStack>', () => {
  beforeEach(() => {
    apiFetchMock.mockReset()
  })

  it('renders nothing when refs is empty', () => {
    const wrapper = mount(PopupStack, { props: { refs: [] } })
    expect(wrapper.findAllComponents(EntityCard).length).toBe(0)
    // No outer container either (v-if guards on length > 0)
    expect(wrapper.find('div').exists()).toBe(false)
  })

  it('renders one EntityCard per ref', async () => {
    apiFetchMock.mockResolvedValue({ name: 'Mocked' })

    const wrapper = mount(PopupStack, {
      props: {
        refs: [
          { kind: 'order' as const,   id: 'o-1' },
          { kind: 'server' as const,  id: 's-1' },
          { kind: 'invoice' as const, id: 'i-1' },
        ],
      },
      global: { stubs: { NuxtLink: NuxtLinkStub } },
    })

    await flushPromises()

    expect(wrapper.findAllComponents(EntityCard).length).toBe(3)
  })

  it('renders 404 fallback for a failed fetch without breaking siblings', async () => {
    apiFetchMock
      .mockResolvedValueOnce({ name: 'Order Title' })
      .mockResolvedValueOnce({ name: 'Server Title' })
      .mockRejectedValueOnce({ statusCode: 404 })

    const wrapper = mount(PopupStack, {
      props: {
        refs: [
          { kind: 'order' as const,   id: 'o-1' },
          { kind: 'server' as const,  id: 's-1' },
          { kind: 'invoice' as const, id: 'i-missing' },
        ],
      },
      global: { stubs: { NuxtLink: NuxtLinkStub } },
    })

    await flushPromises()

    // 3 EntityCards mount; 2 render as anchors, 1 renders fallback text
    expect(wrapper.findAllComponents(EntityCard).length).toBe(3)
    expect(wrapper.text()).toContain("Couldn't load invoice")
    expect(wrapper.findAll('a').length).toBe(2)
  })
})
