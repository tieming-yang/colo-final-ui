import { useOrderChatMachine } from '~/composables/useOrderChatMachine'

const STEP_DELAY = 350 // ms between each phase

/**
 * Automates the entire V1 order flow visually, stepping through each phase
 * with a short delay so the user can see the progression.
 */
export function useOrderAutomation() {
  const {
    orderState,
    advanceTo,
    addMessage,
    reset
  } = useOrderChatMachine()

  const isRunning = ref(false)

  const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

  async function runAutomation() {
    if (isRunning.value) return
    isRunning.value = true

    // 1. Reset to clean state
    reset()
    await navigateTo('/order')
    await wait(STEP_DELAY)

    // 2. Intent → server_quantity
    addMessage('user', 'Ship me a server', 'text')
    advanceTo('server_quantity')
    await wait(STEP_DELAY)

    // 3. server_quantity → config_u_size
    addMessage('user', '1 server', 'text')
    advanceTo('config_u_size')
    await wait(STEP_DELAY)

    // 4. config_u_size → config_power
    orderState.value.servers.forEach(s => s.uSize = 2)
    addMessage('user', '2U', 'text')
    advanceTo('config_power')
    await wait(STEP_DELAY)

    // 5. config_power → config_ips
    orderState.value.servers.forEach(s => s.powerDraw = 500)
    addMessage('user', '500W estimated', 'text')
    advanceTo('config_ips')
    await wait(STEP_DELAY)

    // 6. config_ips → config_bandwidth
    orderState.value.servers.forEach(s => s.ips = 2)
    addMessage('user', '2 IPs', 'text')
    advanceTo('config_bandwidth')
    await wait(STEP_DELAY)

    // 7. config_bandwidth → config_tier
    orderState.value.servers.forEach(s => s.bandwidth = '1G')
    addMessage('user', '1 Gbps', 'text')
    advanceTo('config_tier')
    await wait(STEP_DELAY)

    // 8. config_tier → config_oob
    orderState.value.servers.forEach(s => s.tier = 'Manage')
    addMessage('user', 'Tier: Manage', 'text')
    advanceTo('config_oob')
    await wait(STEP_DELAY)

    // 9. config_oob → config_consent
    orderState.value.servers.forEach(s => s.oobAddon = true)
    addMessage('user', 'Yes, add OOB', 'text')
    advanceTo('config_consent')
    await wait(STEP_DELAY)

    // 10. config_consent → config_term
    orderState.value.servers.forEach(s => {
      s.consentClasses = {
        restart: true,
        freeDisk: true,
        killRunaway: true,
        patch: true,
        reboot: true
      }
    })
    addMessage('user', 'All actions confirmed', 'text')
    advanceTo('config_term')
    await wait(STEP_DELAY)

    // 11. config_term → labor_disclosure
    orderState.value.contractTerm = '1yr'
    addMessage('user', '1 Year term', 'text')
    advanceTo('labor_disclosure')
    await wait(STEP_DELAY)

    // 12. labor_disclosure → contact_email
    addMessage('user', 'Disclosure acknowledged', 'text')
    advanceTo('contact_email')
    await wait(STEP_DELAY)

    // 13. contact_email → contact_verify
    orderState.value.contact.email = 'demo@coloagents.com'
    addMessage('user', 'demo@coloagents.com', 'text')
    advanceTo('contact_verify')
    await wait(STEP_DELAY)

    // 14. contact_verify → contact_phone
    addMessage('user', 'Code verified: 123456', 'text')
    advanceTo('contact_phone')
    await wait(STEP_DELAY)

    // 15. contact_phone → contact_name
    orderState.value.contact.phone = '+1 (512) 555-0199'
    addMessage('user', '+1 (512) 555-0199', 'text')
    advanceTo('contact_name')
    await wait(STEP_DELAY)

    // 16. contact_name → contact_company
    orderState.value.contact.name = 'Alex Rivera'
    addMessage('user', 'Alex Rivera', 'text')
    advanceTo('contact_company')
    await wait(STEP_DELAY)

    // 17. contact_company → tax_reseller
    orderState.value.contact.company = 'Rivera Labs'
    addMessage('user', 'Rivera Labs', 'text')
    advanceTo('tax_reseller')
    await wait(STEP_DELAY)

    // 18. tax_reseller → tax_tos (not a reseller)
    orderState.value.tax.isReseller = false
    addMessage('user', 'No, charge standard tax.', 'text')
    advanceTo('tax_tos')
    await wait(STEP_DELAY)

    // 19. tax_tos → shipping
    orderState.value.tax.tosAccepted = true
    addMessage('user', 'Terms accepted.', 'text')
    advanceTo('shipping')
    await wait(STEP_DELAY)

    // 20. shipping → pay
    orderState.value.shipping = {
      street: '1234 Datacenter Way',
      city: 'Austin',
      state: 'TX',
      zip: '78701',
      country: 'United States'
    }
    addMessage('user', 'Shipping from: 1234 Datacenter Way, Austin, TX 78701', 'text')
    advanceTo('pay')
    await wait(STEP_DELAY)

    // 21. pay → billing_address
    orderState.value.payment = {
      cardNumber: '4242 4242 4242 4242',
      expiry: '12/28',
      cvc: '123'
    }
    addMessage('user', 'Card ending in 4242 added', 'text')
    advanceTo('billing_address')
    await wait(STEP_DELAY)

    // 22. billing_address → review
    orderState.value.billingSameAsShipping = true
    orderState.value.billingAddress = { ...orderState.value.shipping }
    addMessage('user', 'Billing address matches the shipping address', 'text')
    advanceTo('review')
    await wait(STEP_DELAY)

    // 23. review → confirm
    addMessage('user', 'Review complete — confirm the order', 'text')
    advanceTo('confirm')
    await wait(STEP_DELAY)

    // 24. confirm → complete → success
    addMessage('user', 'Payment submitted', 'text')
    advanceTo('complete')
    await wait(500)

    isRunning.value = false
    await navigateTo('/order/success')
  }

  return {
    runAutomation,
    isRunning
  }
}
