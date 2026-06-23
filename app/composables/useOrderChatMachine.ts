import { useStorage } from '@vueuse/core'
import { postVeraStream } from '~/composables/useApiFetch'
import { collectChatReply } from '~/composables/useSseStream'
import { orderPhasePrefix } from '~/types/personas'

export type OrderPhase =
  | 'intent'
  | 'rent_browse'
  | 'rent_choice'
  | 'rent_upsell_tier'
  | 'rent_upsell_ips'
  | 'server_quantity'
  | 'config_u_size'
  | 'config_power'
  | 'config_ips'
  | 'config_bandwidth'
  | 'config_tier'
  | 'config_oob'
  | 'config_consent'
  | 'config_term'
  | 'labor_disclosure'
  | 'contact_email'
  | 'contact_verify'
  | 'contact_phone'
  | 'contact_name'
  | 'contact_company'
  | 'tax_reseller'
  | 'tax_upload'
  | 'tax_tos'
  | 'shipping'
  | 'pay'
  | 'billing_address'
  | 'review'
  | 'confirm'
  | 'complete'

export interface RentChoice {
  sku: string
  displayName: string
  monthlyCents: number
}

export interface RentUpsells {
  tier: 'tier-manage' | 'tier-manage-plus'
  additionalIps: number
}

export type OrderReviewSectionId =
  | 'servers'
  | 'network'
  | 'management'
  | 'contact'
  | 'tax'
  | 'shipping'
  | 'billing'
  | 'review'
  | 'confirm'

export interface ChatMessage {
  id: string
  role: 'vera' | 'user'
  type: 'text' | 'structured'
  structuredType?: OrderPhase
  content: string | null
  timestamp: string
  helpText?: string
}

export interface ServerConfig {
  id: string
  uSize: 1 | 2 | 4
  powerDraw: number
  ips: number
  bandwidth: '100M' | '1G'
  tier: 'None' | 'Watch' | 'Manage' | 'Manage+'
  oobAddon: boolean
  consentClasses: Record<string, boolean>
}

export interface PostalAddress {
  street: string
  city: string
  state: string
  zip: string
  country: string
}

export interface OrderState {
  servers: ServerConfig[]
  contractTerm: '3yr' | '1yr' | 'm2m'
  contact: { email: string; phone: string; name: string; company?: string }
  tax: { isReseller: boolean; certUploaded: boolean; tosAccepted: boolean }
  shipping: PostalAddress
  billingAddress: PostalAddress
  billingSameAsShipping: boolean
  payment: { cardNumber: string; expiry: string; cvc: string }
  // Rent-path additions
  intent: 'ship' | 'rent'
  rentChoice: RentChoice | null
  rentUpsells: RentUpsells
}

type OrderPhaseMeta = {
  prompt?: string
  helpText?: string
  showFreeform: boolean
  tall?: boolean
  reviewSection?: OrderReviewSectionId
  structured?: boolean
}

type OrderReviewSection = {
  id: OrderReviewSectionId
  label: string
  phase: OrderPhase
}

const timestampFormatter = new Intl.DateTimeFormat([], {
  hour: '2-digit',
  minute: '2-digit'
})

const phaseMigrationMap: Record<string, OrderPhase> = {
  tax: 'tax_reseller',
  config: 'server_quantity',
  contact: 'contact_email',
  handoff: 'complete'
}

const defaultShippingAddress: PostalAddress = {
  street: '',
  city: '',
  state: '',
  zip: '',
  country: 'United States'
}

const defaultServer: ServerConfig = {
  id: '1',
  uSize: 1,
  powerDraw: 300,
  ips: 1,
  bandwidth: '100M',
  tier: 'Watch',
  oobAddon: false,
  consentClasses: {
    restart: false,
    freeDisk: false,
    killRunaway: false,
    patch: false,
    reboot: false
  }
}

const ORDER_PHASE_META: Record<OrderPhase, OrderPhaseMeta> = {
  intent: {
    showFreeform: false,
    helpText: 'This opening step lets you choose your path: ship your own server to our datacenter, or rent one of ours.'
  },
  rent_browse: {
    prompt: 'Pick a server class — only in-stock options are shown.',
    helpText: 'Each hardware class is a bare-metal server we own and operate. You get dedicated resources with no neighbors.',
    showFreeform: false
  },
  rent_choice: {
    helpText: 'Confirm the server you picked. The bundle includes Manage tier, 1 Protected IP, and power up to the server\'s typical draw.',
    showFreeform: false
  },
  rent_upsell_tier: {
    helpText: 'Manage+ adds priority human escalation alongside automated remediation. Manage is included in every rent bundle.',
    showFreeform: false
  },
  rent_upsell_ips: {
    helpText: 'Your bundle includes 1 Protected IP. Add more here if your workload needs multiple addresses.',
    showFreeform: false
  },
  server_quantity: {
    prompt: 'How many servers are you shipping?',
    helpText: 'We start with server count because every later estimate, rack footprint, and support option scales from this number.',
    showFreeform: true,
    reviewSection: 'servers'
  },
  config_u_size: {
    prompt: 'What size is each server? 1U is included. Each extra U adds to the monthly rack footprint.',
    helpText: 'Rack size controls how much cabinet space we reserve. Choose the physical height of the chassis you are shipping.',
    showFreeform: true,
    reviewSection: 'servers'
  },
  config_power: {
    prompt: 'Estimate the typical power draw for each server. We switch to measured watts after the box is racked.',
    helpText: 'This first estimate is used for the initial invoice only. Ongoing billing uses real PDU readings after install.',
    showFreeform: true,
    reviewSection: 'network'
  },
  config_ips: {
    prompt: 'How many IPv4 addresses do you want per server?',
    helpText: 'Protected public IPv4 addresses are billed individually, so this is where you size your public addressing footprint.',
    showFreeform: true,
    reviewSection: 'network'
  },
  config_bandwidth: {
    prompt: 'Choose the network port speed for this order.',
    helpText: 'Port speed controls the handoff capacity available on day one. You can start smaller and upgrade later.',
    showFreeform: true,
    reviewSection: 'network'
  },
  config_tier: {
    prompt: 'Which management tier should support this deployment?',
    helpText: 'Management tiers define how much AI and human operational help we provide after the hardware is live.',
    showFreeform: true,
    reviewSection: 'management'
  },
  config_oob: {
    prompt: 'Do you need the OOB LXC recovery container for out-of-band access?',
    helpText: 'OOB LXC gives you a private recovery endpoint even if the server itself is unreachable over the normal network.',
    showFreeform: true,
    reviewSection: 'management'
  },
  config_consent: {
    prompt: 'Which automated remediation actions are you comfortable letting Vera trigger?',
    helpText: 'These permissions decide what the platform can do automatically before escalating to a human operator.',
    showFreeform: true,
    reviewSection: 'management'
  },
  config_term: {
    prompt: 'What contract term are you looking for?',
    helpText: 'Term length affects flexibility and commercial posture. You can compare commitment versus month-to-month freedom here.',
    showFreeform: true,
    reviewSection: 'management'
  },
  labor_disclosure: {
    showFreeform: true,
    reviewSection: 'management',
    structured: true
  },
  contact_email: {
    prompt: 'What email address should own the workspace for this order?',
    helpText: 'We create or attach the workspace to this email so shipping, billing, and support all route to the right account.',
    showFreeform: true,
    reviewSection: 'contact'
  },
  contact_verify: {
    prompt: 'Enter the verification code we sent to your email.',
    helpText: 'The code confirms that we can safely bind the new customer workspace and order trail to this inbox.',
    showFreeform: true,
    reviewSection: 'contact'
  },
  contact_phone: {
    prompt: 'What phone number should our technicians use for install coordination?',
    helpText: 'We use this only for operational callbacks, install windows, and urgent support escalations tied to the order.',
    showFreeform: true,
    reviewSection: 'contact'
  },
  contact_name: {
    prompt: 'What is your full name?',
    helpText: 'We keep the named requestor on the order so approvals, invoices, and support notes stay attributable.',
    showFreeform: true,
    reviewSection: 'contact'
  },
  contact_company: {
    prompt: 'Are you ordering on behalf of a company? This step is optional.',
    helpText: 'If you provide a company name here, we use it for invoice headers, support records, and the customer workspace identity.',
    showFreeform: true,
    reviewSection: 'contact'
  },
  tax_reseller: {
    prompt: 'Are you reselling these services and claiming resale treatment?',
    helpText: 'Reseller status changes how tax is handled, but it requires a valid resale certificate before the exemption applies.',
    showFreeform: true,
    reviewSection: 'tax'
  },
  tax_upload: {
    prompt: 'Upload the resale certificate so we can verify the exemption before billing.',
    helpText: 'The certificate is tied to the account record and reused for future eligible invoices after this order is approved.',
    showFreeform: false,
    tall: true,
    reviewSection: 'tax'
  },
  tax_tos: {
    prompt: 'Review and accept the Terms of Service and Acceptable Use Policy to continue.',
    helpText: 'We need explicit acceptance before we can create the order, reserve capacity, or accept your hardware for install.',
    showFreeform: true,
    reviewSection: 'tax'
  },
  shipping: {
    prompt: 'Where are you shipping the hardware from?',
    helpText: 'The shipping origin lets us align intake expectations, label details, and the initial receiving workflow.',
    showFreeform: false,
    tall: true,
    reviewSection: 'shipping'
  },
  pay: {
    prompt: 'Add the payment card we should keep on file for this order.',
    helpText: 'We collect the card now so the order can progress, but the prototype simulates payment rather than charging immediately.',
    showFreeform: false,
    tall: true,
    reviewSection: 'billing'
  },
  billing_address: {
    prompt: 'What billing address should we associate with that payment method?',
    helpText: 'You can reuse the shipping address or enter a separate billing address for invoice and payment verification purposes.',
    showFreeform: false,
    tall: true,
    reviewSection: 'billing'
  },
  review: {
    prompt: 'Review the order sections below. Jump back to any area, then scroll to the end of the rail when you are ready to confirm.',
    helpText: 'This review step is your final editing pass. Each shortcut returns you to that part of the order so you can make corrections quickly.',
    showFreeform: false,
    tall: true,
    reviewSection: 'review'
  },
  confirm: {
    prompt: 'Everything looks ready. Press Pay to process the order and start onboarding.',
    helpText: 'Confirm moves the order into the simulated payment step and then hands you into the customer onboarding workspace.',
    showFreeform: false,
    tall: true,
    reviewSection: 'confirm'
  },
  complete: {
    prompt: 'Order complete! We will send the shipping instructions right away.',
    helpText: 'The order is now closed out and the workspace becomes the place to continue onboarding and support.',
    showFreeform: false
  }
}

const ORDER_REVIEW_SECTIONS: OrderReviewSection[] = [
  { id: 'servers', label: 'Servers', phase: 'server_quantity' },
  { id: 'network', label: 'Network', phase: 'config_power' },
  { id: 'management', label: 'Management', phase: 'config_tier' },
  { id: 'contact', label: 'Contact', phase: 'contact_email' },
  { id: 'tax', label: 'Tax', phase: 'tax_reseller' },
  { id: 'shipping', label: 'Shipping', phase: 'shipping' },
  { id: 'billing', label: 'Billing', phase: 'pay' },
  { id: 'review', label: 'Review', phase: 'review' },
  { id: 'confirm', label: 'Confirm', phase: 'confirm' }
]

function createMessageId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

function createTimestamp() {
  return timestampFormatter.format(new Date())
}

function createDefaultOrderState(): OrderState {
  return {
    servers: [structuredClone(defaultServer)],
    contractTerm: 'm2m',
    contact: { email: '', phone: '', name: '' },
    tax: { isReseller: false, certUploaded: false, tosAccepted: false },
    shipping: { ...defaultShippingAddress },
    billingAddress: { ...defaultShippingAddress },
    billingSameAsShipping: true,
    payment: { cardNumber: '', expiry: '', cvc: '' },
    intent: 'ship',
    rentChoice: null,
    rentUpsells: { tier: 'tier-manage', additionalIps: 0 }
  }
}

function createWelcomeMessage(): ChatMessage {
  return {
    id: createMessageId('vera'),
    role: 'vera',
    type: 'text',
    content: "Hi! I'm Vera, your AI datacenter assistant. Welcome! Let's get your server shipped to us. The setup process takes about 3 minutes.",
    timestamp: createTimestamp()
  }
}

function normalizePhase(value: string): OrderPhase {
  const normalized = phaseMigrationMap[value] ?? value
  return normalized in ORDER_PHASE_META ? (normalized as OrderPhase) : 'intent'
}

function getPhaseMeta(phase: OrderPhase) {
  return ORDER_PHASE_META[phase]
}

export function useOrderChatMachine() {
  const currentPhase = useStorage<OrderPhase>('colo_v1_order_phase', 'intent')
  currentPhase.value = normalizePhase(currentPhase.value as string)

  const messages = useStorage<ChatMessage[]>('colo_v1_order_messages', [createWelcomeMessage()])
  const phaseHistory = useStorage<OrderPhase[]>('colo_v1_order_history', [])
  const orderState = useStorage<OrderState>('colo_v1_order_state', createDefaultOrderState())

  const defaults = createDefaultOrderState()
  orderState.value = {
    ...defaults,
    ...orderState.value,
    contact: {
      ...defaults.contact,
      ...orderState.value.contact
    },
    tax: {
      ...defaults.tax,
      ...orderState.value.tax
    },
    shipping: {
      ...defaultShippingAddress,
      ...orderState.value.shipping
    },
    billingAddress: {
      ...defaultShippingAddress,
      ...orderState.value.billingAddress
    },
    payment: {
      ...defaults.payment,
      ...orderState.value.payment
    },
    rentUpsells: {
      ...defaults.rentUpsells,
      ...(orderState.value.rentUpsells ?? {})
    }
  }

  const hasDynamicWidget = computed(() => currentPhase.value !== 'complete')
  const currentPhaseMeta = computed(() => getPhaseMeta(currentPhase.value))
  const showFreeformInput = computed(() => currentPhaseMeta.value.showFreeform)
  const isTallDynamicPhase = computed(() => !!currentPhaseMeta.value.tall)

  const addMessage = (
    role: 'vera' | 'user',
    content: string | null,
    type: 'text' | 'structured' = 'text',
    structuredType?: ChatMessage['structuredType'],
    helpText?: string
  ) => {
    messages.value.push({
      id: createMessageId(role),
      role,
      type,
      structuredType,
      content,
      timestamp: createTimestamp(),
      helpText
    })
  }

  function pushPhasePrompt(phase: OrderPhase) {
    const meta = getPhaseMeta(phase)

    if (meta.structured) {
      addMessage('vera', null, 'structured', phase, meta.helpText)
      return
    }

    if (meta.prompt) {
      addMessage('vera', meta.prompt, 'text', undefined, meta.helpText)
    }
  }

  function setPhase(phase: OrderPhase, options?: { rememberCurrent?: boolean; prompt?: boolean }) {
    const rememberCurrent = options?.rememberCurrent ?? true
    const prompt = options?.prompt ?? true

    if (rememberCurrent && currentPhase.value !== phase) {
      phaseHistory.value.push(currentPhase.value)
    }

    currentPhase.value = phase

    if (prompt) {
      pushPhasePrompt(phase)
    }
  }

  const advanceTo = (phase: OrderPhase) => {
    setPhase(phase)
  }

  const askQuestion = async (question: string) => {
    addMessage('user', question, 'text')

    // Push a "thinking" placeholder; we patch its content in-place when Vera
    // responds. Mutate through messages.value[idx] so the change goes via
    // Vue's reactive proxy (useStorage wraps messages in a reactive ref;
    // mutating the raw object reference we pushed does NOT trigger updates).
    const thinkingId = createMessageId('vera')
    messages.value.push({
      id: thinkingId,
      role: 'vera',
      type: 'text',
      content: 'Thinking…',
      timestamp: createTimestamp(),
    })

    const patchThinking = (content: string) => {
      const target = messages.value.find(m => m.id === thinkingId)
      if (target) target.content = content
    }

    // /api/chat requires typ='customer' JWT and returns text/event-stream
    // (since the 2-engine rebuild on 2026-05-08). Anonymous wizard users
    // get a JWT via /api/guest/session (vera_guest persona). 401-on-guest
    // path is retried once after clearing + re-minting; 401-on-real-token
    // falls through to the friendly error.

    const phase = currentPhase.value
    const prefix = phase ? orderPhasePrefix(phase) : ''
    const finalText = prefix + question

    try {
      // postVeraStream handles real-token + guest fallback + 401 retry.
      const r = await postVeraStream({ message: finalText }, { allowGuestFallback: true })
      if (r.status === 401) {
        // Real-token expiry (or guest mint still failing) — show the
        // verification-pending message; this matches the previous catch path.
        patchThinking("I'll come online once your email is verified — please keep going with the order, and I can answer questions in detail after that step.")
        return
      }
      if (!r.ok) {
        const detail = await r.text().catch(() => '')
        throw new Error(`vera chat ${r.status}${detail ? `: ${detail}` : ''}`)
      }
      const { text } = await collectChatReply(r)
      patchThinking(text || 'Sorry, I had trouble reaching Vera.')
    }
    catch (e: any) {
      const friendly = e?.data?.detail || e?.message || 'Sorry, I had trouble reaching Vera.'
      patchThinking(friendly)
    }
  }

  const elaborateOnMessage = (message: ChatMessage) => {
    if (!message.helpText) {
      return
    }

    addMessage('user', 'Can you elaborate on that?', 'text')

    window.setTimeout(() => {
      addMessage('vera', message.helpText ?? "Here's a little more detail on that step.", 'text')
    }, 180)
  }

  const goBack = () => {
    if (phaseHistory.value.length === 0) {
      return
    }

    currentPhase.value = phaseHistory.value.pop()!
  }

  const goToPhase = (targetPhase: OrderPhase) => {
    if (currentPhase.value === targetPhase) {
      return
    }

    setPhase(targetPhase, { rememberCurrent: true, prompt: true })
  }

  const reset = () => {
    currentPhase.value = 'intent'
    phaseHistory.value = []
    messages.value = [createWelcomeMessage()]
    orderState.value = createDefaultOrderState()
  }

  function setIntent(intent: 'ship' | 'rent') {
    orderState.value.intent = intent
  }

  function setRentChoice(choice: RentChoice) {
    orderState.value.rentChoice = choice
  }

  return {
    ORDER_REVIEW_SECTIONS,
    addMessage,
    advanceTo,
    askQuestion,
    currentPhase,
    currentPhaseMeta,
    elaborateOnMessage,
    goBack,
    goToPhase,
    hasDynamicWidget,
    isTallDynamicPhase,
    messages,
    orderState,
    phaseHistory,
    reset,
    setIntent,
    setRentChoice,
    showFreeformInput
  }
}
