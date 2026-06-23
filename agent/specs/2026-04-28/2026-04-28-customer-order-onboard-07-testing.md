# Section 7 — Testing approach

> **Status:** PARKED. See [00-index](./2026-04-28-customer-order-onboard-00-index.md). Final companion. The other six are: [01-architecture](./2026-04-28-customer-order-onboard-01-architecture.md), [02-order-chat](./2026-04-28-customer-order-onboard-02-order-chat.md), [03-onboard-journey](./2026-04-28-customer-order-onboard-03-onboard-journey.md), [04-data-model](./2026-04-28-customer-order-onboard-04-data-model.md), [05-persistence-resume](./2026-04-28-customer-order-onboard-05-persistence-resume.md), [06-error-handling](./2026-04-28-customer-order-onboard-06-error-handling.md).

V2 has 685 passing tests / 0 warnings (per `project_colo_v2.md`). New tests slot into the existing `modules/<tier>/<module>/tests/` pattern, run under V2's existing pytest + asyncpg session-loop config, **never mock the database** (`feedback_customer_isolation.md` invariant; `feedback_alter_then_producer.md` shows what happens when this is violated).

---

## Test layers

| Layer | What it covers | New test files |
|-------|----------------|----------------|
| **Unit** (pure logic) | pricing calculator (rack-fee `max(0, U-1) × 4.99`, per-line tax math from CLAUDE.md, consent-class validation, magic-link token gen/validate, chat state-machine transitions) | `order_chat/tests/test_pricing.py`, `test_state_machine.py`, `test_consent.py`, `test_magic_link.py` |
| **DB integration** (real Postgres) | chat-session persist+resume, multi-table writes (customer + session + acks in one txn), tax-cert upload+storage+SHA, lifecycle-aggregator query, power_usage_log + Stripe metered-usage report, oob_lxc_subscriptions 1:1 with servers | `order_chat/tests/test_persistence.py`, `onboarding/tests/test_lifecycle_aggregator.py`, `billing/tests/test_metered_power.py` |
| **API / router** (with auth) | every new endpoint with positional JWT-derived `customer_id`; verifies isolation invariant (V1 Module 3a.3) | `order_chat/tests/test_api.py`, `onboarding/tests/test_api.py`, `tax_certificates/tests/test_api.py` |
| **Customer isolation regression** | Customer A's JWT must NEVER return B's chat / order / cert / lifecycle / consent / oob_lxc — at ANY layer (V1 Module 3a invariant 9 + 10) | `tests/test_customer_isolation.py` (extend the existing V1-style file with new tables and endpoints) |
| **Smoke** (end-to-end) | full happy-path order on each tier (None / Watch / OOB / Manage / Manage+); resume from magic link; post-pay → onboarding visible; 7-item checklist transitions; tech-receive failure → labor approval | `scripts/v2_smoke.sh` adds ~25 new checks |
| **LLM** (stub mode) | Vera tone bubbles render, KB-rail returns expected entries, prompt-injection text gets stripped+logged, AI-cost-cap activates KB-only mode without breaking flow | `order_chat/tests/test_vera_chat.py`, `test_kb_rail.py` |
| **Stripe** (with `stripe.TestClient`-style fixtures) | Checkout Session create/success/fail, webhook idempotency, three-fail fraud lock, subscription month-2 metered-usage report | `order_chat/tests/test_stripe_checkout.py`, `billing/tests/test_subscription_lifecycle.py` |

---

## Cross-tier matrix tests (parametrized over the 5 tier values)

For each of `none / watch / oob_lxc / manage / manage_plus`:

- Tier-picker advance produces correct quote bar total
- Manage / Manage+ trigger consent step; None / Watch / OOB skip it
- Onboarding aggregator returns correct phase per tier
- Post-online behavior correct per tier:
  - None: silent (no polling)
  - Watch: 30m polling
  - OOB: console URL pinned, no customer-server polling
  - Manage: 15m polling + consent-gated auto-fix dispatch
  - Manage+: Manage behavior + on-call human pager
- OOB-tier server gets `oob_lxc_subscriptions` row provisioned at item 7 (shipped) flip
- Multi-server orders with mixed tiers work (server #1 = Watch, server #2 = Manage — different consent rows)

---

## Time-sensitive tests

Use `freezegun` per V2's existing pattern:

- Day 1 / 3 / 7 / 14 / 21 / 28 abandoned-cart Vera-email firings
- Magic-link 7-day TTL expiry + renewal on click
- Power billing mode flip at `received → online` (mid-month-1 boundary; verify estimate covers full month, no proration)
- Customer-stuck-at-IPMI Phase 6 nag schedule
- Stripe Subscription anchor day for metered-usage report

---

## Failure-mode tests

One per error path in [06-error-handling](./2026-04-28-customer-order-onboard-06-error-handling.md):

- All Stripe APIs down → Checkout creation retry → fallback async pay-by-email
- All AI providers down → KB-only mode; chat still completes
- AI daily $5 cap hit → tone bubbles fall through to KB
- Resale cert upload mid-chat: corrupt file rejected, oversize rejected, network-fail resumable
- Customer-A-claims-Customer-B's-magic-link via tampered token → generic redirect, no leak
- Three card declines → `fraud_review` + iptables block fires
- Backend crashes mid-chat → reload restores state from `chat_sessions.state` JSON
- Multi-tab race → trailing tab observes advance + renders refresh banner
- Customer revokes consent class post-Manage-tier → next polling cycle respects new state
- OOB LXC provisioning fails 3x → ops alert + customer-facing popup; no billing impact

---

## V2 conftest registration

Per `project_colo_v2.md` known quirk: submodule migration dirs need explicit registration in `modules/conftest.py` `_bootstrap_schema` fixture. Add registrations for:

- `modules/customer/order_chat/db/migrations/`
- `modules/customer/onboarding/db/migrations/`
- `modules/admin/tax_certificates/db/migrations/`

Per same memory's quirk: snapshot-and-restore the cron registry between tests (NOT `reset_registry()` in autouse fixture — that wipes existing cron registrations and breaks other test files). Pattern lives in `modules/admin/crons/tests/test_cron_tools.py` — reuse it.

Per `feedback_hook_no_asyncio_run.md`: never `asyncio.run()` in a sync hook handler. The new abandoned-cart hooks must be async-native to share the pytest-asyncio session loop.

Per `feedback_alter_then_producer.md`: deploy `ALTER TABLE` migrations BEFORE writer code that references new columns. Otherwise `clickhouse-driver`-style INSERTs (or in V2's case asyncpg) fail with KeyError on missing columns. For this design's seven-step migration order ([04-data-model](./2026-04-28-customer-order-onboard-04-data-model.md)), the rule is: deploy migrations 1-9 → restart backend → confirm health → only then enable the new code paths.

---

## Coverage targets

Consistent with V2's existing posture:

- **New modules:** 90%+ line coverage in unit + DB integration tests
- **Customer-isolation test:** 100% endpoint coverage (every new `/api/me/*` and `/api/order/*` route exercised with both customer A and B JWTs)
- **Smoke** must stay green for both stub mode and live mode (we already gate live-mode by env var per V2 system_config)

---

## Acceptance gate before merge

1. All new tests pass + 0 warnings
2. Existing 685 tests still pass
3. Smoke harness passes 145 + 25 new = ~170 checks
4. Customer-isolation regression test exercises every NEW table at every NEW endpoint with two-customer JWT swap
5. Manual smoke on test-mode V2 (`192.168.0.199`):
   - One full order on each of the 5 tiers (5 orders)
   - One resume from magic link
   - One tech-receive failure with labor approval
   - One Manage-tier consent revocation post-online → next cycle respects it
   - One OOB-tier order with successful LXC provisioning at server-shipped flip
6. Code review checks customer-isolation invariants (no SQL accepts user-supplied `customer_id`; no Vera tool accepts `customer_id`; every fetcher takes it positionally from JWT)

---

## What's NOT in this spec's tests

- **Frontend visual regression tests** — V2 doesn't have a Playwright/Chromatic setup yet; if added later, tests for the chat-bubble layouts go there. Not blocking.
- **Load tests** — order chat traffic at v1 scale is low (single-digit orders/day projected). Add load tests when crossing 100 orders/day or when chat advance latency degrades.
- **Pen tests** — security review separate from QA. Customer-isolation regression test catches the most critical class of vulnerability (cross-customer data access); other classes covered by the broader V2 security posture.
- **Accessibility tests** — not in scope of this spec; covered by V2 frontend redesign Plans 52-60.
