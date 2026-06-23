# Section 5 — Persistence, resume, magic-link UX

> **Status:** PARKED. See [00-index](./2026-04-28-customer-order-onboard-00-index.md). Companions: [02-order-chat](./2026-04-28-customer-order-onboard-02-order-chat.md), [04-data-model](./2026-04-28-customer-order-onboard-04-data-model.md).

The Hybrid C decision (Q3 in [00-index](./2026-04-28-customer-order-onboard-00-index.md)) commits to mid-chat guest creation. This section specs the cross-session continuity that makes that real — for a B2B buyer who closes the tab, switches devices, or needs IT approval before paying.

---

## What gets persisted, when

| Event | Persistence |
|-------|-------------|
| Each chat advance | `chat_sessions.state` JSONB rewritten with full phase + answers snapshot |
| First valid email | `customers` row created (`status='guest'`), `chat_sessions.customer_id` back-filled, `magic_link_token` minted, resume email queued |
| Resale cert upload | File written to `/var/lib/colo-v2/uploads/{guest_customer_id}/`, `tax_certificates` row inserted, link held by `chat_sessions.state.resale_cert_id` |
| Labor / ToS / consent acks | `acknowledgment_events` row written immediately |
| Stripe Checkout Session created | `chat_sessions.state.stripe_checkout_session_id` set; `chat_sessions.status='paying'` |
| Stripe webhook `checkout.session.completed` | Customer flips `'guest' → 'active'`, `chat_sessions.status='converted'`, `magic_link_token` rotated, welcome + checklist emails fire |

All persistence happens **before** the response returns to the customer. A backend crash during Vera's response renders never erases progress.

---

## Magic-link mechanics

- **Token:** 32 random URL-safe bytes (~43 chars). Generated at first-email capture. Stored in `customers.magic_link_token` (UNIQUE index per [04-data-model](./2026-04-28-customer-order-onboard-04-data-model.md)) and emailed.
- **URL:** `https://coloagents.com/order/resume?token={token}`
- **TTL:** 7 days from issuance. Renewable: any successful click extends TTL by another 7 days.
- **Multi-use within TTL** (so the customer can forward to their CFO / IT for approval) — not single-use.
- **Rate limit:** max 3 generations per email per hour at `modules/base/rate_limit/dep.py` (matches V2's existing signup rate limit pattern).
- **Token rotates** the moment Stripe Checkout fires (preventing session replay post-pay).

### Click validation flow

1. Backend looks up `customers.magic_link_token = ?` AND `magic_link_expires_at > now()`.
2. If valid → mint a 24h JWT cookie (matches V2's existing customer JWT scope) → 302 to `/order?resume=true`.
3. If expired but customer row still exists → page renders *"Your link expired but we kept your spot — want a new one?"* + email field. New token issued. Throttled by the rate limit above.
4. If `customer` row TTL'd (30 days, per `chat_sessions.expires_at`) → generic *"Sorry, that saved spot is gone. Want to start fresh? →"* — never leaks email existence.

Failure paths (malformed token, signature mismatch) all redirect to the same generic page — no enumeration. No timing attack: response time normalized via constant-time comparison + a fixed sleep when the token doesn't match.

---

## Resume UX (the moment the customer clicks the link)

1. Backend validates token + sets cookie + redirects to `/order?session={session_id}`.
2. Frontend fetches `chat_sessions.state` via `/api/me/order_chat/state` (customer-id-scoped via JWT, isolation invariant from [01-architecture](./2026-04-28-customer-order-onboard-01-architecture.md)).
3. **Full chat history rehydration** — every prior Vera bubble + customer answer renders chronologically, scrollable. Lemonade-pattern. Cost: 1–3KB; negligible. Customer feels picked-up, not restarted.
4. Vera's first bubble: *"Welcome back — picking up where we left off."* Not a re-greet. Just resume.
5. Pinned quote bar shows the current running total reconstructed from `state.answers`.
6. Customer drops at the last unanswered question. They can scroll back and tap any earlier answer to edit; editing rolls state forward from that step (later answers are forgotten — Vera explains this on edit). Same pattern Lemonade uses for "change my address mid-flow."

---

## Cross-device handoff

- Customer enters email on phone → opens resume link on laptop. Both devices end up with valid 24h JWT cookies until pay completes.
- If customer pays on device B while device A still has the chat open — device A polls `chat_sessions.status` every 30s while in `paying` state. On status change to `converted`, the tab snaps to a *"This order is complete — open dashboard →"* card.

## Same email entered in two sessions

(E.g., customer never used the resume link, started over from scratch.)

- Second session detects existing email at Phase 4 step 7 → soft merge: *"You already started an order. Pick up from there?"* with [Resume previous] / [Discard and start fresh].
- **[Resume previous]** — issues a fresh magic link to the email; customer clicks it as normal. Old session continues.
- **[Discard and start fresh]** — nukes the old `chat_sessions` row and migrates the customer's existing `tax_certificates` files / `acknowledgment_events` to the new session — no data loss. Old `acknowledgment_events` rows have their `session_id` set to NULL via FK (`ON DELETE SET NULL`) so the audit trail survives.

---

## Email cadence (abandoned-cart)

Wired into V2's `automation_rules`:

| When | Trigger | Subject | Skipped if |
|------|---------|---------|------------|
| T+0 (post first-email) | `chat_sessions.status='active'` AND email captured | *"Saving your spot — finish whenever"* | — |
| T+6h | Still `'active'`, last-step unchanged | *"Pick up where you left off"* | Status changed |
| T+24h | Still `'active'` | *"Still here when you're ready"* | Status changed |
| T+72h | Still `'active'` | (silent — don't be a pest) | — |
| T+7d (TTL hit) | Token expiring | *"Your saved order expires today"* | Status changed |
| T+30d | TTL hit | (no email — chat session deleted, customer row deleted, no PII to email) | — |

All emails respect `notification_preferences` (V1 Module 9c) — except `payment_failed_sms_override`, which never fires here (no payment yet).

---

## Stripe redirect seam (Q5 = Hybrid C, "seamless return")

- *"Lock it in →"* button creates Stripe Checkout Session via `modules/base/integrations/stripe`. Session ID stored in `chat_sessions.state.stripe_checkout_session_id`. Frontend redirects browser to Stripe-hosted page.
- Behind the redirect, V2 pre-renders a skeleton dashboard at `/order/success?cs={cs_id}` so the return is fast.
- Stripe success URL: `https://coloagents.com/order/success?cs={CHECKOUT_SESSION_ID}` (Stripe substitutes the placeholder).
- On return: backend validates `cs_id` matches `chat_sessions.state.stripe_checkout_session_id` AND that Stripe webhook has fired with `payment_status='paid'` (poll Stripe API once if webhook is racing). If both ✓ → render Vera's *"You're in"* final bubble + 5s auto-redirect to `/dashboard`.
- **Webhook is the source of truth:** even if the customer closes the tab during the redirect, `customers.status='active'` flips and welcome/checklist emails fire. Customer can re-arrive at any time and they're an active customer with a Lifecycle Hero waiting.
- **Stripe failure URL:** `/order/failed?cs={cs_id}` → Vera bubble *"Card didn't go through — try again or use a different one?"* → single retry to a fresh Checkout Session. Three failures across one session → `fraud_events` row + `customers.status='fraud_review'` per CLAUDE.md card-testing rules + manual unlock required.

### Idempotency
- Webhook handler keyed on `stripe.event.id`; duplicates are no-ops.
- The `/api/order/poll/{cs_id}` endpoint (called by frontend if no `'active'` flip within 10s of return) reads Stripe Session directly, fires the same flip + emails, idempotent.
- Magic-link click during `chat_sessions.status='converted'` → redirects to `/dashboard` (no re-rendering chat).

---

## Post-pay password setup (optional)

Welcome email contains a 7-day magic-link to `/set-password?token=…`. Customer can:

- **Skip** — keep using magic-link-only auth (Lemonade-default; sufficient for most B2B colo customers)
- **Set a password** — for shared-account scenarios (CFO + sysadmin both need access). Then both magic-link AND password work.

Default is magic-link-only because:
1. It's lower friction.
2. It eliminates the most common B2B SaaS abandonment ("can't remember password" two weeks later).
3. It matches V2's existing `pending_first_login` pattern in `_create_customer_row` (V1 reference: `~/colo/coloagents/api/admin_ops.py:221`).

The set-password page hashes via V2's existing `modules/base/auth/passwords.py` (bcrypt). Once set, future magic-link emails still work — but customers can also log in with email+password.

---

## Security invariants

Extends `feedback_customer_isolation.md`:

1. **Magic-link tokens never carry `customer_id` in the URL** — always indirect via DB lookup. Tokens leak in browser history; customer IDs would be a privacy hole.
2. **All customer-scoped data fetchers** (chat state, tax cert preview, consent rows) take `customer_id` positionally from JWT — never from token, query string, or chat state.
3. **The token validation endpoint is the ONLY place that maps token → customer_id.** Once mapped, the JWT is the sole identity carrier for the rest of the session.
4. **LLM (Vera) has zero tools that accept `customer_id` or `magic_link_token` parameters** — same invariant as V1 Module 3a.4. Even a prompt-injected Vera cannot cross-customer.
5. **Resume link clicks logged to `customer_action_log`** (already in V2): `{action: 'resume_link_used', customer_id, ip, user_agent, ts}`. Anomalies (link click from a country far from order origin, more than N clicks per token) flagged to `ai_security_log`.
6. **Constant-time token comparison** at validation, plus a fixed-jitter sleep on mismatch — no timing oracle for token enumeration.

---

## Multi-tab race condition

- Two tabs open with the same session. Both poll `chat_sessions.state.last_step` and `updated_at` every 30s.
- Whichever advances first wins — the other tab on next poll renders a non-blocking banner *"This order was advanced in another tab — refresh →"*. Refresh rehydrates from current state.
- Last-writer-wins for state; it's a single-customer scenario so conflicts are rare and benign.
- Stripe Checkout creation is debounced server-side: if two tabs both hit "Lock it in →" within 5s, the second request returns the first's existing `stripe_checkout_session_id` instead of creating a duplicate session.

---

## Backend container restart mid-chat

Chat state is in PG, not memory. Customer reload picks up where they were. Active Stripe Checkout Sessions survive on Stripe's side. Active uploads in-flight may need re-upload (rare; chat is short).

A graceful shutdown handler flushes in-progress writes + sets all `'active'` sessions' `updated_at` to now (so the abandoned-cart cron doesn't immediately fire on restart).
