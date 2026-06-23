# Section 1 — Architecture overview

> **Status:** PARKED. See [00-index](./2026-04-28-customer-order-onboard-00-index.md) for context. This is one of seven section files; siblings link from the index.

## Two phases, one agent

The customer journey has two phases that share one persona (Vera). Vera does not "hand off" to a different system between them — only the surface changes.

```
ORDER (Vera in chat, ~3-5 min)         ONBOARD (Vera via email + dashboard, ~7-14 days)
─────────────────────────────          ────────────────────────────────────────────────
landing → configure → contact   →      shipping checklist → ship → tech receives →
→ tax/legal → pay → "you're in"        IPMI setup → server online → operational dashboard
```

### Order phase

Single Lemonade-style Vera-led chat at `coloagents.com/order`. One landing CTA. Configures a Physical Colo bundle:

- N servers × U size (1U / 2U / 4U)
- Power per server (slider, default 300W, billed estimated for month 1)
- IPs per server (default 1)
- Bandwidth (100M default, 1G upgrade +$9.99)
- Per-server tier (None / Watch / OOB LXC / Manage / Manage+ — see ladder below)
- Contract term (3yr / 1yr / m2m)
- Shipping address

Plus mid-chat:
- Hybrid mid-chat guest-customer creation (at first valid email)
- Resale cert upload (if reseller)
- ToS + AUP acceptance
- Labor disclosure acknowledgment
- Consent class checkboxes (only if any server picked Manage / Manage+)

Quote bar pinned above chat shows running total live. Stripe Checkout with seamless return at "Lock it in →".

### Onboard phase

Picks up where the chat ends. V2 ports V1 CLAUDE.md's Lifecycle Hero pattern (Module 1, "Dashboard Takeover Mode") and the 7-item checklist (`onboarding_checklists` + `checklist_items` tables — `onboarding_checklists` already exists in V2 per `project_virtual_infra_core.md`; `checklist_items` is new).

Vera no longer chats — she emails and surfaces popups on the dashboard. Customer self-confirms 4 items (IP pre-config, IPMI creds, shipping label, ship); tech confirms 3 at receive (tag front, tag back, rails). Daily AI follow-ups on pending items per V1 spec. Failure path mid-onboard ("tag missing → $150 labor estimate") routes through Vera as a chat popup with [Approve] or [Dispute via AI] — same primitives as the order chat, different surface (dashboard hero, not full-page).

### Continuity is the agent, not the UI

Vera is one persona across both phases; the UI rotates through three surfaces:
1. Order page (full chat)
2. Email (welcome + checklist + status updates + day-1/3/7/14 reminders)
3. Dashboard hero (Lifecycle Hero with embedded chat sidebar)

Customer never feels handed off to a different system.

---

## Per-server tier ladder

| Tier | Price/server/mo | Pitch | Consent? |
|------|----------------|-------|----------|
| None | $0 | *"Pure colo. You handle everything."* | No |
| **Watch** | **$4.99 (DEFAULT)** | ***"We tell you what's wrong."*** | No |
| OOB LXC | $9.99 | *"You fix it, with our console."* | No |
| Manage | $14.99 | *"We fix it for you."* | Yes (class checkboxes) |
| Manage+ | $19.99 | *"We fix it + human backstop."* | Yes (class checkboxes) |

Mutually exclusive per server. Different servers in the same order can have different tiers. Each $5 step buys one specific additional value — clean ladder, scannable in three seconds.

**Watch is preselected on render.** Forces the customer to actively downgrade to None (the $0 floor remains available so sysadmins with their own ops aren't trapped into a managed tier). Indecisive customers land at the safe minimum (alerts) instead of $0 silent failure.

---

## Three runtime surfaces

### 1. Frontend
V2 React + Vite + Tailwind. New `frontend/src/portal/order/OrderChat.jsx` for the order phase. Existing dashboard gets a new `<LifecycleHero>` component (ports V1's Mode A/Mode B logic) that activates whenever any of the customer's servers is in onboarding lifecycle state. Both reuse Vera's existing chat primitives (Typewriter, ThinkingIndicator, AIChatSidebar from `project_colo_v2.md`) plus a new `<RunningQuoteBar>` (pinned top) and `<ChatStepRenderer>` that renders structured input bubbles (radio, slider, file-upload, address picker, Stripe redirect button).

### 2. Backend
- **New `modules/customer/order_chat/`** — chat session state, deterministic per-phase question state machine, Vera tool dispatch for KB lookups + price calc + cert upload + Stripe Checkout session creation. Owns: `chat_sessions`, `acknowledgment_events`, `customer_consent`.
- **New `modules/customer/onboarding/`** — checklist tables, item-state machine, daily-followup cron, tech-receive endpoints, lifecycle transitions, OOB LXC provisioning trigger. Owns: `checklist_items`, `lifecycle_issues`, `oob_lxc_subscriptions`.
- **New `modules/admin/tax_certificates/`** — V1-style port. Owns: `tax_certificates`.
- **`modules/customer/billing/`** — extended with `power_usage_log` table + Stripe Subscription metered-usage reporter cron.
- **`modules/base/auth/`** — alters `customers` (status='guest', magic_link_token, phone, addresses).
- **`modules/admin/gmail/`** — extends existing `hooks.py` with new templates: checklist email, day-1/3/7/14 reminders, receive-confirmation, charge-approval-request, server-online.

### 3. Existing services leaned on
- `modules/base/auth` — guest JWT mid-chat, full JWT post-pay
- `modules/base/integrations/stripe` — Checkout Sessions + Subscription creation post-pay
- `ai_knowledge_base` (V1 Module 2b) — KB consult rail
- `customer_action_log` (V2 existing) — every popup ack, magic-link click, payment retry, tier change
- `automation_rules` (V1 Module 15) — drives email cadence and cron triggers

---

## Architectural rules (binding)

1. **Chat is deterministic, not LLM-free-form.** A state machine drives question order in both order and onboard phases. The LLM (Vera) handles tone, KB consult answers, error explanations, follow-up message phrasing, and dispute conversations — never flow control. Keeps customer-isolation invariants from `feedback_customer_isolation.md` enforceable.
2. **Customer isolation is code-level.** Every fetcher in both new modules takes `customer_id` positionally from the validated JWT. No tool accepts `customer_id`. No SQL accepts user-supplied `customer_id`. (V1 Module 3a invariants 1-9, ported.)
3. **LLM downtime never blocks payment.** All AI providers down → KB-only fallback for tone bubbles; deterministic state machine still advances; customer can finish the order even if Vera is mute.
4. **Idempotency on every external integration.** Stripe webhooks, magic-link clicks, chat advances are all safe to repeat. Section 6 details specific edge cases.
5. **Persist-before-respond** for any data that costs the customer time: chat answers, file uploads, acks. Backend crash never erases progress. Section 5 details persistence model.

---

## Hard dependencies (must ship before or alongside)

- Stripe webhook handlers for `checkout.session.completed`, `invoice.payment_failed`, `customer.subscription.updated` (V2 has Checkout but Subscription lifecycle wiring may need verification at implementation time)
- `customer_action_log` table (already in V2 per IPMI module)
- Gmail templates (new): welcome, checklist, day-1/3/7/14 reminders, receive-confirmation, charge-approval-request, server-online
- V2 frontend redesign Plans 52-60 (this design is parked until those land)

---

## Out of scope of this spec

- OOB LXC add-on flow for existing customers (post-onboard, in-dashboard) — separate spec
- "Just IPs" add-on flow for existing customers (post-onboard, in-dashboard) — separate spec
- Manage+ human-tech-on-call paging logic — tier feature, not onboard concern — separate spec
- Lifecycle Hero **RMA** flavor (V1 Flavor B) — separate spec
- Lifecycle Hero **Cancellation** flavor (V1 Flavor C) — separate spec
- Multi-flavor concurrency priority rules (inherit from V1 spec when those flavors ship)
- ColoAgents storefront marketing site — assumes landing CTA exists and routes to `/order`
