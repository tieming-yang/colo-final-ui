# Section 6 — Error handling, abandonment, failure modes

> **Status:** PARKED. See [00-index](./2026-04-28-customer-order-onboard-00-index.md). Companions: all prior sections.

Organized by failure surface. Every path leads to either auto-recovery, a customer-visible Vera bubble, or a graceful degradation — never a blank screen or a silent abandonment.

---

## 6.1 Order-chat runtime errors

| Failure | Detection | Behavior |
|---------|-----------|----------|
| Frontend drops connection mid-question | React Query retry / SSE reconnect | Spinner with *"Reconnecting…"*. Backend `chat_sessions.state` already persisted at last advance, so reload restores chat exactly. |
| Backend 5xx during state advance | API returns 503 | Vera bubble *"Hit a snag — saving your progress, give me a sec."* + auto-retry x3 with exponential backoff. After 3 fails, *"Something on our end is broken. We saved your spot — link sent to your email."* + force-issue magic link + redirect. |
| Customer enters invalid input (bad email format, 0 servers, 50W power, etc.) | Pydantic validation in `OrderChatBody` | Inline validation under the input bubble (red border + Vera-toned text like *"Looks like a typo — try a real email"*). No advance until valid. Validation copy is Vera-toned, never raw error strings. |
| Multi-tab race | Both tabs poll `chat_sessions.updated_at` every 30s | Last-writer-wins; the trailing tab on next poll renders a non-blocking banner *"This order was advanced in another tab — refresh →"*. (Detail in [05-persistence-resume](./2026-04-28-customer-order-onboard-05-persistence-resume.md).) |
| Browser back-button after advance | History entry per phase | Customer can navigate back to a previous phase; clicking [Edit] on a prior answer rolls state forward from that step (later answers cleared, with Vera disclosure). |

---

## 6.2 File upload errors (resale cert)

| Failure | Behavior |
|---------|----------|
| File > 10MB | Inline rejection: *"Max 10MB — yours is 14MB. Compress?"* — no upload attempt. |
| Corrupt PDF / unsupported MIME type | Server-side magic-byte check after upload, before write. On fail: *"That file didn't open right — try a different copy."* No `tax_certificates` row created. Temp file deleted. |
| Network upload fail mid-stream | Resumable: chunk-aware on retry; if total fails three times, *"Upload's struggling — want to skip and email it later?"* Vera offers `[Skip and email cert@coloagents.com later]` path that flips order to non-resale tax until cert verified. |
| Storage write fail (`/var/lib/colo-v2/uploads/` full or read-only) | Hard error logged to `ai_security_log` + Sentry + on-call page. Customer-facing message: *"Storage hiccup — we'll save your cert another way. Continue?"* + temporary in-memory hold + retry on background queue. |

---

## 6.3 Stripe Checkout failures

| Failure | Source | Behavior |
|---------|--------|----------|
| Checkout Session creation fails (Stripe API down) | `stripe.error.APIConnectionError` / 5xx | *"Card processor's slow — let me retry."* x3, then *"We can't reach Stripe right now. Want to email you a one-click pay link when it's back?"* — async pay-by-email path + magic link. |
| Card declined at Stripe page | Stripe error code returned in failure URL | Return to `/order/failed?reason={code}`. Vera bubble translates code: *"Bank declined this card — wrong CVV, insufficient funds, or fraud filter. Try a different card?"* |
| Three card failures in one session | Counter on `fraud_events` keyed by `chat_sessions.id` + email + IP | Per CLAUDE.md fraud rules: account flipped to `'fraud_review'`, IP added to 24h iptables block, owner paged via SMS, *"We've paused payment on this account — we'll reach out shortly to verify."* Customer sees a generic but warm bubble; never the word "fraud." |
| Webhook never arrives (Stripe success but our endpoint missed it) | Frontend on `/order/success` polls Stripe API directly via backend `/api/order/poll/{cs_id}` if no `customers.status='active'` flip within 10s | Backend reads Stripe Session, manually flips status, fires welcome + checklist emails. Idempotent: webhook arriving later is a no-op. |
| Customer pays but closes tab before reaching `/order/success` | Webhook handles flip independently | Customer arrives at `coloagents.com` later → magic link in welcome email → `/dashboard` lifecycle hero already rendered. No data loss. |
| Stripe Subscription month-2+ invoice fails | V2 existing `invoice.payment_failed` webhook handler | Per CLAUDE.md late-payment ladder (Net 15 → 7d retry → 14d portal lock → 30d server-off → 60d terminate). Vera follows up via email + SMS at each step. None of this is in this spec — V2 already wires it. |

---

## 6.4 Vera / LLM / KB-rail errors

| Failure | Behavior |
|---------|----------|
| KB rail query returns no match | Vera falls through to LLM provider chain (`gemini → anthropic`). Reply prefixed with confidence-low marker; `ai_kb_misses` row written so admins can promote into KB. |
| All AI providers return error | KB-only mode: Vera renders a generic but on-brand bubble (*"I'm not sure — let me put you in touch with someone. [Email Charles] / [Continue order without me]"*). Order chat is **deterministic state machine**, not LLM-dependent for flow control — customer can finish the order even if Vera is mute. KB-rail consult is the only LLM-dependent path; without LLM, KB-rail returns *"Drop us a note — we'll get back fast."* |
| AI daily $5 cost cap hit (per V2 memory `project_colo_v2.md`) | `enforce_cap_or_raise()` blocks all LLM calls | Same KB-only mode as above. Owner gets dashboard alert. Cap is per-day, resets at UTC midnight. Customer order never blocked. |
| Vera prompt injection attempt | `ai_security_log` row + suspicious text stripped before LLM call | Vera responds with the on-brand refusal already specced in V1 Module 3c. Order continues; the injection attempt does not affect deterministic flow. |
| Tool call returns malformed payload | Tool layer wraps every call with try/except; on fail returns `{ok:false, reason:"..."}` | Vera explains in plain language and offers a path forward. Never raw stack trace. |

---

## 6.5 Rate limiting

Already covered by V2's `modules/base/rate_limit/dep.py`:
- `signup` scope: 5/hr/IP — covers `/api/auth/signup` (the implicit endpoint when `chat_sessions` first creates a guest customer)
- `magic_link` scope (NEW): 3/hr/email — prevents resume-link spam
- `chat_advance` scope (NEW): 60/hr/customer — prevents chat-as-dos
- `cert_upload` scope (NEW): 5/hr/customer — prevents storage exhaustion

429 response → Vera bubble *"You're going faster than I can keep up — give me a minute."* + Retry-After respected.

---

## 6.6 Onboard-journey failure paths

| Failure | When | Behavior |
|---------|------|----------|
| Customer never ships (≤30 days) | Day 1 / 3 / 7 / 14 / 21 / 28 nags via `automation_rules` | Each nag is a Vera-voiced email + dashboard hero popup. Day 21: *"Want to extend the order or get help?"* with [Need help shipping] / [Extend 30 days] / [Cancel] CTAs. |
| Customer ships wrong server / serial | Tech receive flow flags via `lifecycle_issues.issue_type='wrong_serial'` | Vera popup with photos + serial mismatch + estimate to ship-back-at-customer-cost OR rack-it-anyway-with-asset-correction. Customer decides. |
| Server arrives damaged | `lifecycle_issues.issue_type='damaged'` + tech-uploaded photos | Vera popup: *"Server arrived with [damage description]. Photos attached. Options: ship back to you ($150 + carrier), file carrier insurance claim, or we test on bench ($150)."* |
| Tag missing on receive | Phase 5 standard flow ([03-onboard-journey](./2026-04-28-customer-order-onboard-03-onboard-journey.md)) | Vera popup with [Approve labor estimate] / [Dispute via AI]. Same primitive. |
| Customer never enters IPMI creds | Phase 6 stalls > 14 days | Daily Vera popup nudges. Day 14: *"Want our tech to set IPMI creds for you? $150 (one-time, with prior approval). Or send creds via secure form here."* |
| IPMI creds entered but wrong | Backend test connect on submission | Inline error: *"Couldn't reach your IPMI with those creds — typo? Wrong network?"* Customer can retry indefinitely. After 5 failed tests, Vera popup offers tech help. |
| OOB LXC provisioning fails | `oob_lxc_subscriptions.status='failed'` | Backend retry x3 with exponential backoff. After 3 fails, alert ops + Vera popup to customer: *"Your OOB workstation needs manual setup — we're on it. Usually under 24h. We'll email when it's ready."* No customer billing impact (LXC bills on `status='ready'`, not on order). |
| PDU not reading customer's outlet | `power_usage_log` empty for > 48h after `received → online` | Ops alerted; customer billed on estimate one extra month while ops fixes the PDU. Customer informed via email if estimate is materially wrong. |
| Customer revokes consent class post-Manage-tier | `customer_consent.classes` JSONB updated (new row inserted, old `revoked_at` set) | Within 5 min (next polling cycle), Vera observes revocation. Subsequent automation rules respect the new class set. If all classes revoked, Vera offers tier downgrade or OOB-LXC swap; never silently keeps acting. |
| Customer downgrades tier post-online | Dashboard tier-picker → Stripe Subscription line item swap | Per CLAUDE.md AUP, no service interruption. Lifecycle Hero does not re-trigger. Only the polling cadence + consent rules change. |

---

## 6.7 Cross-cutting

### DB transactions
Multi-table writes (e.g., signup → `customers` + `chat_sessions` + `acknowledgment_event`) wrapped in single async session per V2's `AsyncSessionLocal()` pattern. Partial failures roll back; customer sees a single retry-friendly error bubble.

### Backend container restart mid-chat
Chat state in PG, not memory. Customer reload picks up where they were. Active Stripe Checkout Sessions survive (Stripe-side state). Active uploads in-flight may need re-upload (rare; chat is short). A graceful shutdown handler flushes in-progress writes.

### AI cost cap hit ($5/day)
Order chat continues (deterministic); only KB-rail and Vera's tone-bubbles fall back to KB-only mode. Owner alerted via dashboard. Cap resets at UTC midnight.

### Sentry / observability
Every backend error tagged with `customer_id` (when known) + `chat_session_id` per V2 observability module. Errors with `customer_id=null` (pre-guest-creation) tagged with `chat_session_id` + `ip` for triage.

### Audit trail
Every `lifecycle_issues` resolution, `customer_consent` change, magic-link use, payment retry, and tier change writes a row to `customer_action_log` (V2 existing). Owner-side audit dashboard already wired.

---

## Failure-mode design principles (binding rules)

1. **Customer never sees a stack trace, raw Stripe error code, or technical jargon.** Vera translates everything.
2. **Every error path has a forward action — never a dead-end.** Even fraud-lock has *"We'll reach out shortly."*
3. **Order chat flow control is deterministic; LLM downtime never blocks payment.**
4. **Idempotency on every external integration** — Stripe webhooks, magic-link clicks, chat advances all safe to repeat.
5. **Persist-before-respond** for everything that costs the customer time (chat answers, uploads, acks). A backend crash never erases progress.
6. **Money & legal events** (pay, ToS ack, consent class change, cert upload) are immutable in their own tables — the source of truth even if `chat_sessions.state` JSON is corrupted.
