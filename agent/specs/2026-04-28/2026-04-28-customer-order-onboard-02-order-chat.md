# Section 2 — Order chat flow

> **Status:** PARKED. See [00-index](./2026-04-28-customer-order-onboard-00-index.md). Companion to [01-architecture](./2026-04-28-customer-order-onboard-01-architecture.md).

Single Vera-led chat at `coloagents.com/order`. ~10–13 turns for the typical 1-server order; multi-server orders extend the per-server config phase. One question per bubble; quote bar live the whole time.

---

## Phase 0 — Landing (no chat yet)

Single CTA *"Ship me a server →"* on `coloagents.com`. Sub-link *"Not sure what you need? Ask Vera →"* opens the **KB-consult rail** (read-only chat, no order state). The KB rail can route into the order chat at any moment via a *"Ready to get started? →"* CTA Vera offers when the customer signals intent.

The KB rail also handles education on tiers a customer cannot buy standalone (OOB LXC alone, Watch alone, Just-IPs alone) — Vera explains how each works and that they require a primary server with us, then routes to the order chat for the bundle.

## Phase 1 — Intent ack (1 turn)

Vera: *"Hi — let's get your server shipped to us. About 3 minutes."* → [Let's go] / [Tell me more] (latter forks to KB rail).

## Phase 2 — Bundle config

1. **How many servers are you shipping?** (stepper, default 1)
2. **Per server** (loops for N>1, accordion-style):
   - U size (1U / 2U / 4U) — Vera bubble: *"What size is each server? 1U is on the house. Each extra U is $4.99/mo."* Picker shows the rack delta inline next to each option (1U $0 / 2U $4.99 / 4U $14.97).
   - Peak power draw (slider 100–2000W, default 300W) — Vera bubble: *"Your first invoice will use this estimate. Once your server is racked and our PDU is reading actual draw, future invoices switch to measured watts — pay for what you use."* Tooltip links to KB entry "How power billing works."
   - IPs (stepper, default 1)
3. **Bandwidth** (radio: 100M included / 1G +$9.99)
4. **Per-server tier picker** — 5 radios with **Watch preselected**. Order top-to-bottom mirrors the ladder from [01-architecture](./2026-04-28-customer-order-onboard-01-architecture.md). Watch row gets a subtle "← starts here" pip so the customer knows it's preselected, not pre-paid. Quote bar updates per click.
5. **Consent classes** (conditional — only if any server picked Manage / Manage+):
   - Class checkboxes:
     - Restart a hung service
     - Free disk space (rotate/delete logs older than configured retention)
     - Kill a runaway process consuming >X% CPU for >N min
     - Apply security patches in the configured maintenance window
     - Reboot the server (Manage+ only, last-resort)
   - All on by default. At least one must stay checked or Vera offers a tier downgrade or OOB-LXC swap.
   - Consent logged into `customer_consent` table per server (see [04-data-model](./2026-04-28-customer-order-onboard-04-data-model.md)) with class flags + timestamp + JWT-derived `customer_id` + IP.
   - Manage+ adds a single subhead: *"And if our AI escalates, a human technician is paged in parallel — you'll see them in the loop, not after."*
6. **Contract term** (3yr / 1yr / m2m) — power rate adjusts in quote bar live ($0.20 / $0.25 / $0.30 per W per CLAUDE.md pricing).

## Phase 3 — Labor disclosure (1 turn, not skippable)

Dedicated bubble:

> *"Quick heads-up about physical hands. These are free for any active server, no questions asked:*
> - *Visual inspection — "is my server on, LEDs blinking?" (1/day)*
> - *Photo of front or back panel (1/day)*
> - *Verify a specific cable is connected*
> - *Reseat a visibly unplugged power cable*
> - *Power cycle via PDU (1/month)*
> - *Read sensor data (temps, beep codes, boot messages)*
>
> *Anything beyond this is $150/hr in 15-minute increments — but only after we tell you the estimate and you approve. We never start labor without your sign-off."*

[Got it] advances + writes `acknowledgment_event` row (event_type='labor_disclosure'). Quote bar footer shows the labor line for the rest of the chat: *"Physical hands $150/hr · approval-gated · 6 free services included"*.

## Phase 4 — Contact + guest account

7. **Email** (validated). At the first valid email:
   - Backend creates `customers` row with `status='guest'`
   - Mints a guest JWT (cookie set, 24h)
   - Mints a magic-link token (`customers.magic_link_token`, TTL 7d)
   - Sends a "saving your spot" email with the resume link — drop-and-resume now works (see [05-persistence-resume](./2026-04-28-customer-order-onboard-05-persistence-resume.md)).
8. **Phone** (required — datacenter must reach customer per CLAUDE.md `notify.payment_failed_sms_override`).
9. **Name** (full name).
10. **Company** (optional).

## Phase 5 — Tax / legal

11. *Will you resell these services?* (Yes / No). If yes → file-upload bubble:
    - PDF / JPG, max 10MB
    - Stored in `/var/lib/colo-v2/uploads/{customer_id}/tax_certs/`
    - `tax_certificates` row inserted with `verified=false` until manager review
    - Customer sees confirmation: *"Got it. Once we verify, you won't pay tax on eligible items. Until then, your first invoice charges full Texas tax — we'll credit any overage on the next invoice once verified."*
12. **ToS + AUP single checkbox** above the pay button:
    - *"I agree to [Terms of Service](/legal/tos.pdf) and [Acceptable Use Policy](/legal/aup.pdf)"*
    - Acknowledgment logged via `acknowledgment_event` (event_type='tos_aup').

## Phase 6 — Shipping address

13. *Where are you shipping from?* — single multi-line address bubble with field-by-field validation:
    - Street, city, state, ZIP, country
    - No autocomplete in v1 (skip Google Maps API dep)
    - Saved to `customers.shipping_address` JSONB AND copied immutably to `orders.shipping_address` JSONB at order placement (so historical fidelity survives the customer moving later)

## Phase 7 — Pay

14. **Final summary card** (not a bubble — full-width review screen):
    - Itemized table per server (rack + IPs + tier + consent classes if any + bandwidth)
    - Power line tagged "(estimated, month 1 only)" with footnote
    - Tax breakdown by line item per CLAUDE.md tax rules:
      - Rack: 0% (real-property lease)
      - Power: 8.25% (electricity)
      - IPs: 6.60% effective (data processing, 80% rule)
      - Bandwidth: 0% (internet access exempt)
    - Total
    - Labor disclosure recap: *"Physical hands $150/hr if needed, with prior approval. 6 free courtesy services included."*
    - Power-billing recap: *"Month 1 power: estimated. Month 2+: measured."*
    - **"Lock it in →"** button creates a Stripe Checkout Session (`mode=subscription`, line items mapped to V2's existing Stripe products) and redirects.
15. After Stripe success URL → backend webhook flips `customers.status='active'`, creates `orders` + `servers` rows, fires welcome + checklist emails, returns frontend to a `/order/success` chat bubble.

## Phase 8 — Handoff to onboard

Vera: *"You're in. Shipping checklist is on its way to your inbox. Your dashboard is here →"*

5s auto-redirect to `/dashboard`. Lifecycle Hero takes over (see [03-onboard-journey](./2026-04-28-customer-order-onboard-03-onboard-journey.md)).

---

## Special branches

### Abandonment
Guest customer who closes the tab gets one resume-link email at +6h, another at +24h, none after that until the +7d "your saved order expires today" email. Guest rows TTL 30 days, then deleted. Full email cadence in [05-persistence-resume](./2026-04-28-customer-order-onboard-05-persistence-resume.md).

### Resume from magic link
Clicking the email link rehydrates chat state (we persist `chat_sessions.state` JSONB on every advance). Vera opens with *"Welcome back — picking up where we left off."* Full chat history rendered chronologically; customer can scroll back and tap any earlier answer to edit. Editing rolls state forward from that step (later answers cleared, with Vera disclosure). Detail in [05-persistence-resume](./2026-04-28-customer-order-onboard-05-persistence-resume.md).

### Stripe failure
Checkout returns to `/order/failed`. Vera bubble: *"Card didn't go through. Want to try again or use a different one?"* Single retry to a fresh Checkout Session. Three failures across one session → `fraud_events` row + `customers.status='fraud_review'` per CLAUDE.md card-testing rules. Detail in [06-error-handling](./2026-04-28-customer-order-onboard-06-error-handling.md).

### KB-rail interruption
At any phase, customer types *"wait, what's Manage+?"* or *"is OOB LXC required?"* → Vera answers from KB inline (popup card with full tier explanation), **not** a flow detour. Order state preserved exactly. KB query writes an `ai_kb_misses` row if no entry matches, so admins can promote into KB.

### One-server vs multi-server
For N=1, phase 2 step 2 is one question, not a loop. For N>1, the per-server panel is a tabbed widget where the customer fills server #1 fully, then #2, etc. Quote bar shows running per-server subtotal as each tab completes. Tier picker fires once per server (server #1 might be Watch, server #2 might be Manage — different consent rows in `customer_consent`).

### Customer changes # of servers mid-flow
Increasing N: Vera adds a new server-config tab, defaults all fields. Decreasing N: Vera asks *"Drop server #2 — keeping its config in case you want it back?"*; on confirm, marks the per-server state as `inactive` in `chat_sessions.state` (preserves data for back-button) but removes from quote.

### Customer wants OOB LXC tier on a server but no IPs
Not allowed. OOB LXC needs a public IP. If customer picks OOB LXC tier with 0 IPs, validation forces minimum 1 IP — Vera explains: *"OOB workstation needs at least one IP — adding one for $4.99/mo."*

### Customer wants None tier
Allowed. Quote bar shows *"$0 managed tier · you handle everything"* explicitly. After purchase, Vera goes silent for that server (no polling, no proactive insights). Lifecycle Hero still runs through receive → online; after that the dashboard goes operational and quiet.
