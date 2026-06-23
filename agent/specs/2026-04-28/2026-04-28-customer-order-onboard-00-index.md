# Customer Order & Onboard — Design Index

**Status:** PARKED. Awaiting V2 frontend redesign (`docs/design/v2-redesign-plans.md` Plans 52-60). Implementation planning resumes after the dashboard design lands.

**Date drafted:** 2026-04-28

**Scope:** Lemonade-style Vera-led order chat → multi-week physical-colo onboard journey. New customer signup is the "Ship me a Server" path; OOB LXC, Watch tier, Manage tier are picked inside the chat (not standalone signup paths).

---

## Section files

| # | File | Topic |
|---|------|-------|
| 1 | [01-architecture](./2026-04-28-customer-order-onboard-01-architecture.md) | Two-phase architecture (Order chat + Onboard journey), 5-tier per-server ladder, runtime surfaces |
| 2 | [02-order-chat](./2026-04-28-customer-order-onboard-02-order-chat.md) | Order chat flow: 8 phases (intent → config → labor disclosure → contact → tax → shipping → pay → handoff), branches, edge cases |
| 3 | [03-onboard-journey](./2026-04-28-customer-order-onboard-03-onboard-journey.md) | Post-pay journey: Lifecycle Hero, 7-item checklist, email cadence, tier-specific post-online behavior, OOB LXC parallel provisioning |
| 4 | [04-data-model](./2026-04-28-customer-order-onboard-04-data-model.md) | 11 schema deltas (8 new tables + 3 alters), migration order, customer-isolation invariants |
| 5 | [05-persistence-resume](./2026-04-28-customer-order-onboard-05-persistence-resume.md) | Chat persistence, magic-link UX, cross-device handoff, Stripe redirect seam, post-pay password setup |
| 6 | [06-error-handling](./2026-04-28-customer-order-onboard-06-error-handling.md) | Failure modes (chat, Stripe, AI providers, fraud, abandonment, billing) + failure-mode design principles |
| 7 | [07-testing](./2026-04-28-customer-order-onboard-07-testing.md) | Test layers (unit/DB/API/isolation/smoke/LLM/Stripe), cross-tier matrix, time-sensitive tests, coverage targets |

---

## Decision log (locked during brainstorm)

| Q | Decision |
|---|----------|
| Q1 — Scope | **Universal flow** — single configurator handles all bundle shapes. (Not a multi-product router.) |
| Q2 — Routing | **Landing-page CTA + KB consult rail.** One primary CTA on `coloagents.com`; sub-link to a read-only Vera consult chat for "tell me more" customers, which can route into the order chat at any moment. |
| Q3 — Account creation | **Hybrid mid-chat guest creation.** `customers` row created at first valid email submission with `status='guest'` + magic-link JWT. Status flips to `'active'` at Stripe success. |
| Q4 — Quote display | **Pinned running total.** Sticky bar above chat shows current total + line summary. Updates live with each answer. Tap → full breakdown drawer. |
| Q5 — Payment integration | **Stripe Checkout with seamless return.** Redirect-style Checkout Sessions (V2 existing pattern) wrapped with a pre-rendered skeleton dashboard for fast return. Webhook is the source of truth. |
| Q6 — Product taxonomy | **Single primary path: Ship a Server.** OOB LXC, Watch tier, "Just IPs" — none are standalone signup paths. OOB LXC and Just-IPs require an existing physical server with us. KB rail handles education on tiers a customer cannot buy standalone. |
| Q7 — Tax / legal | **Mid-chat collection.** Resale cert as a chat bubble (file-upload), ToS + AUP single checkbox above the pay button. First invoice is correct from day 1. |

### Refinements added during section presentation

- **Labor disclosure** ($150/hr human labor with prior approval, 6 free courtesy services from V1 CLAUDE.md Module 6) surfaced in 3 places: tier explanation bubble, dedicated "what if hands are needed?" bubble, pinned quote bar footer.
- **Manage / Manage+ consent gate** with enumerated class checkboxes (restart service / free disk / kill runaway / patch in window / reboot). Customer ticks specific classes; default all on. Stored in `customer_consent` table (revocable from dashboard).
- **OOB LXC repositioned** from add-on to **peer tier** ($9.99 per server, mutually exclusive with None / Watch / Manage / Manage+). The "fix-it-yourself with our private console" alternative to Manage/Manage+. Provisioned in parallel with shipping.
- **Per-server tier ladder is 5 options, mutually exclusive:**
  - None ($0) — *"Pure colo. You handle everything."*
  - **Watch ($4.99) — DEFAULT** — *"We tell you what's wrong."*
  - OOB LXC ($9.99) — *"You fix it, with our console."*
  - Manage ($14.99) — *"We fix it for you."*
  - Manage+ ($19.99) — *"We fix it + human backstop."*
- **Rack-fee formula:** `rack_fee = max(0, U - 1) × $4.99` per server. 1U is on the house.
- **First invoice is estimated.** Power billing flips from `estimated` to `metered` at the moment the server transitions `received → online` and PDU starts polling. Customer sees this disclosure during the power-draw question and on the final summary card.

---

## Source-of-truth references

- **V1 CLAUDE.md** (`~/colo/CLAUDE.md`) — canonical procedure for all modules; this design ports Modules 1, 2g, 3a, 6, 11, 12, 15 into V2 with refinements.
- **V1 implementation** (`~/colo/coloagents/api/admin_ops.py:276` `onboard_customer_composite`) — reference for guest-creation idempotency on email.
- **V2 project memory** (`project_colo_v2.md`, `feedback_v2_is_live.md`, `feedback_v2_foundation.md`) — current V2 architecture invariants this design must respect.
- **Customer isolation invariant** (`feedback_customer_isolation.md`) — every fetcher takes `customer_id` positionally from JWT; no LLM tool accepts `customer_id`.
- **Brand voice** (`project_coloagents_brand_voice.md`) — peace-of-mind tone, 躺赚/躺赢 philosophy, locked pricing ladder.

## Lemonade research

Externally researched during brainstorm; informed the chat-bubble cadence, one-question-per-screen pattern, mid-chat email collection (flipped funnel), and "automagical registration":

- [Lemonade's user onboarding — GoodUX (Appcues)](https://goodux.appcues.com/blog/lemonade-user-onboarding)
- [How Conversational AI Made Lemonade the Fastest-Growing AI Insurance Company — Perspective AI](https://getperspective.ai/blog/lemonade-case-study-conversational-ai-insurance)
- [How Lemonade Found A Sweet Spot With AI — UXReactor](https://uxreactor.com/lemonade-ai-disrupts-insurance-industry/)
- [Lemonade: Complex insurance quotes in less than 90 seconds — Takuma Kakehi (Medium)](https://medium.com/@takuma.kakehi/lemonade-complex-insurance-quotes-in-less-than-90-seconds-afcc23ad0fe)

---

## Out of scope (named explicitly to head off scope creep)

- OOB LXC standalone signup (not allowed — must have a physical server with us)
- "Just IPs" standalone signup (same constraint — IPs attach to our hardware)
- OOB LXC as upgrade-from-Watch later from dashboard (separate spec)
- Lifecycle Hero **RMA flavor** (V1 Flavor B) — separate spec
- Lifecycle Hero **Cancellation flavor** (V1 Flavor C) — separate spec
- Multi-flavor concurrency priority rules (inherited when those flavors ship)
- Manage+ human-tech-on-call paging logic — a tier feature, not an onboard concern
- OS deployment server / PXE flow at first online (V1 Module 11j; customer can do this post-online)
- ColoAgents storefront marketing site (`coloagents.com`) — this spec assumes the landing CTA exists and routes to `/order`

---

## When this picks up

After V2 frontend redesign Plans 52-60 land. The new dashboard primitives (Lifecycle Hero, popup stack, chat sidebar) from that work are dependencies for both Section 2 (order chat surface) and Section 3 (onboard hero). Once those primitives exist, the next steps are:

1. Self-review pass on these 7 files (already done at draft time; re-run to catch staleness)
2. Owner approval per file
3. Invoke `writing-plans` skill to produce the implementation plan
4. Execute under TDD (per V2 norms)
