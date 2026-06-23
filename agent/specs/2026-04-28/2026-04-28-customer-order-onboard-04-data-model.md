# Section 4 — Data model

> **Status:** PARKED. See [00-index](./2026-04-28-customer-order-onboard-00-index.md). Companions: [02-order-chat](./2026-04-28-customer-order-onboard-02-order-chat.md), [03-onboard-journey](./2026-04-28-customer-order-onboard-03-onboard-journey.md).

11 schema deltas total: 8 new tables + 3 alters. Verify-before-create at migration time — `onboarding_checklists` already exists in V2 per `project_virtual_infra_core.md` Task 1; alter rather than create. Other "exists" claims to verify against current V2 schema at implementation time.

**Pre-existing tables this design depends on (verify in V2 at implementation time):**

- `customers` (V2 base/auth) — altered by this spec
- `servers` (V2 customer/billing or similar) — altered by this spec
- `onboarding_checklists` (V2 per `project_virtual_infra_core.md`) — altered by this spec
- `admin_users` (V2 base/auth) — referenced as FK target
- `customer_action_log` (V2 customer/ipmi) — referenced for audit logging, no schema change
- `fraud_events` (V1 CLAUDE.md card-testing rules) — **referenced by [06-error-handling](./2026-04-28-customer-order-onboard-06-error-handling.md) Section 6.3 for the three-fail card lock. If absent in V2, port from V1 schema as part of this spec's implementation plan: `id, source_ip, email, stripe_customer_id, event_type, card_fingerprint, card_last4, result, created_at`**
- `ai_kb_misses` (V1 Module 2f) — referenced by [02-order-chat](./2026-04-28-customer-order-onboard-02-order-chat.md) KB-rail interruption branch
- `ai_security_log` (V1 Module 3c) — referenced by [05-persistence-resume](./2026-04-28-customer-order-onboard-05-persistence-resume.md) for prompt-injection logging
- `notification_preferences` (V1 Module 9c / V2 settings module) — referenced by email cadence in [03-onboard-journey](./2026-04-28-customer-order-onboard-03-onboard-journey.md)
- `automation_rules` (V1 Module 15) — referenced by email cadence; likely needs V2 port (separate spec or part of this implementation)

If any of these are absent in V2 at implementation time, they become part of the dependency graph for the implementation plan, NOT silently created by this spec's migrations.

---

## Tables grouped by module

### `modules/base/auth` — alter `customers`

```sql
ALTER TABLE customers
  -- existing status enum gains 'guest'
  -- (current values: 'pending_first_login', 'active', 'fraud_review', ...)
  ADD COLUMN phone TEXT NULL,
    -- required for status='active' (CHECK constraint added in same migration)
  ADD COLUMN magic_link_token TEXT NULL UNIQUE,
  ADD COLUMN magic_link_expires_at TIMESTAMPTZ NULL,
  ADD COLUMN shipping_address JSONB NULL,
    -- {street, city, state, zip, country}
  ADD COLUMN billing_address JSONB NULL,
  ADD COLUMN company_name TEXT NULL;

CREATE INDEX customers_magic_link_token_idx
  ON customers (magic_link_token)
  WHERE magic_link_token IS NOT NULL;
```

Notes:
- `magic_link_token` rotates the moment Stripe Checkout fires (per [05-persistence-resume](./2026-04-28-customer-order-onboard-05-persistence-resume.md))
- After `status='active'`, a CHECK ensures `phone IS NOT NULL`
- Addresses are JSONB at this level. `orders.shipping_address` is an immutable copy at order time (see below) — `customers.shipping_address` is the current default for the customer's next order.

### `modules/customer/order_chat` — 3 NEW tables

#### `chat_sessions` — order chat state for resume

```sql
CREATE TABLE chat_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NULL REFERENCES customers(id) ON DELETE CASCADE,
    -- NULL allowed pre-guest-creation (Phase 4 step 7 backfills)
  state JSONB NOT NULL DEFAULT '{}',
    -- {phase, answers: {...}, last_step, stripe_checkout_session_id, ...}
  last_step TEXT NULL,
  status TEXT NOT NULL DEFAULT 'active'
    CHECK (status IN ('active','paying','converted','abandoned','expired')),
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (now() + interval '30 days'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX chat_sessions_customer_id_idx ON chat_sessions(customer_id);
CREATE INDEX chat_sessions_status_expires_idx
  ON chat_sessions(status, expires_at)
  WHERE status IN ('active','abandoned');
```

#### `acknowledgment_events` — labor disclosure, ToS, consent class snapshots, reseller declarations

```sql
CREATE TABLE acknowledgment_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  session_id UUID NULL REFERENCES chat_sessions(id) ON DELETE SET NULL,
  event_type TEXT NOT NULL
    CHECK (event_type IN (
      'labor_disclosure',
      'tos_aup',
      'manage_consent_change',
      'reseller_declared',
      'tier_downgrade_offered',
      'oob_swap_offered'
    )),
  payload JSONB NOT NULL DEFAULT '{}',
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX acknowledgment_events_customer_id_idx
  ON acknowledgment_events(customer_id, event_type);
```

#### `customer_consent` — Manage / Manage+ class consent (one row per consent-tier server)

```sql
CREATE TABLE customer_consent (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  server_id UUID NOT NULL REFERENCES servers(id) ON DELETE CASCADE,
  tier TEXT NOT NULL CHECK (tier IN ('manage','manage_plus')),
  classes JSONB NOT NULL,
    -- {"restart_service":bool,"free_disk":bool,"kill_runaway":bool,
    --  "patch_in_window":bool,"reboot":bool}
  revoked_at TIMESTAMPTZ NULL,
  last_changed_by UUID NULL,
    -- customer.id or admin_users.id; null = system
  ip_address INET,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX customer_consent_active_per_server_idx
  ON customer_consent(customer_id, server_id)
  WHERE revoked_at IS NULL;
```

Audit trail: revocations don't delete rows; they set `revoked_at` and a new row is inserted for the new consent state. Historical consent at any timestamp can be reconstructed.

### `modules/admin/tax_certificates` — 1 NEW table (V1 port)

```sql
CREATE TABLE tax_certificates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  certificate_type TEXT NOT NULL
    CHECK (certificate_type IN ('resale','exempt','government')),
  certificate_number TEXT NULL,
  issuing_state CHAR(2) NULL,
  file_path TEXT NOT NULL,
    -- /var/lib/colo-v2/uploads/{customer_id}/tax_certs/{uuid}.pdf
  file_sha256 TEXT NOT NULL,
  verified BOOLEAN NOT NULL DEFAULT FALSE,
  verified_by UUID NULL REFERENCES admin_users(id) ON DELETE SET NULL,
  verified_at TIMESTAMPTZ NULL,
  expiry_date DATE NULL,
  uploaded_during_session_id UUID NULL REFERENCES chat_sessions(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX tax_certificates_customer_id_idx ON tax_certificates(customer_id);
CREATE INDEX tax_certificates_verified_idx ON tax_certificates(customer_id) WHERE verified = TRUE;
```

### `modules/customer/billing` — `orders` (verify if exists; alter or create) + alter `servers`

#### `orders`

```sql
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'placed'
    CHECK (status IN ('placed','shipped','received','online','active','cancelled')),
  placed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  stripe_subscription_id TEXT NULL,
  stripe_checkout_session_id TEXT NULL,
  contract_term TEXT NOT NULL CHECK (contract_term IN ('m2m','1yr','3yr')),
  shipping_address JSONB NOT NULL,
    -- snapshot at order time, immutable; customer can move later without affecting history
  total_quoted_cents BIGINT NOT NULL,
  tax_total_cents BIGINT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ NULL
);

CREATE INDEX orders_customer_id_idx ON orders(customer_id, status);
```

#### `servers` add columns

```sql
ALTER TABLE servers
  ADD COLUMN order_id UUID NULL REFERENCES orders(id) ON DELETE SET NULL,
  ADD COLUMN tier TEXT NOT NULL DEFAULT 'watch'
    CHECK (tier IN ('none','watch','oob_lxc','manage','manage_plus')),
  ADD COLUMN u_size SMALLINT NOT NULL DEFAULT 1,
  ADD COLUMN power_estimate_watts INT NOT NULL,
  ADD COLUMN power_billing_mode TEXT NOT NULL DEFAULT 'estimated'
    CHECK (power_billing_mode IN ('estimated','metered')),
  ADD COLUMN bandwidth_tier TEXT NOT NULL DEFAULT '100m'
    CHECK (bandwidth_tier IN ('100m','1g'));
```

Computed elsewhere (no schema change): `rack_fee_cents = MAX(0, u_size - 1) * pricing.rack_per_additional_u * 100` (per [00-index](./2026-04-28-customer-order-onboard-00-index.md) decision log).

### `modules/customer/onboarding` — alter `onboarding_checklists` + 3 NEW tables

#### Alter `onboarding_checklists` (existing per `project_virtual_infra_core.md`)

```sql
ALTER TABLE onboarding_checklists
  ADD COLUMN phase SMALLINT NOT NULL DEFAULT 2,
    -- V1 phase 1-7 from CLAUDE.md Module 1
  ADD COLUMN tier_at_creation TEXT NULL
    CHECK (tier_at_creation IN ('none','watch','oob_lxc','manage','manage_plus'));
    -- snapshot — needed because tier can change post-online but we want to know
    -- how the +1 OOB item should have been generated
```

#### `checklist_items` (NEW, V1 schema port)

```sql
CREATE TABLE checklist_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  checklist_id UUID NOT NULL REFERENCES onboarding_checklists(id) ON DELETE CASCADE,
  item_key TEXT NOT NULL
    CHECK (item_key IN (
      'tag_front','tag_back','rails',
      'ip_preconfig','ipmi_creds','shipping_label','shipped',
      'oob_console_delivered'
    )),
  label TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending','confirmed','failed','waived')),
  confirmed_by TEXT NULL
    CHECK (confirmed_by IN ('customer','technician','ai','system')),
  notes TEXT NULL,
  photo_url TEXT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (checklist_id, item_key)
);
```

#### `lifecycle_issues` (NEW — Phase 5 failure flow)

```sql
CREATE TABLE lifecycle_issues (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  checklist_item_id UUID NOT NULL REFERENCES checklist_items(id) ON DELETE CASCADE,
  customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  server_id UUID NOT NULL REFERENCES servers(id) ON DELETE CASCADE,
  issue_type TEXT NOT NULL
    CHECK (issue_type IN ('missing_tag','no_rails','damaged','misconfig','wrong_serial','other')),
  labor_estimate_minutes INT NULL,
  labor_estimate_cents BIGINT NULL,
  status TEXT NOT NULL DEFAULT 'pending_approval'
    CHECK (status IN ('pending_approval','approved','disputed','resolved')),
  customer_decision TEXT NULL
    CHECK (customer_decision IN ('approved','disputed') OR customer_decision IS NULL),
  customer_decision_at TIMESTAMPTZ NULL,
  tech_notes TEXT NULL,
  photo_urls JSONB NOT NULL DEFAULT '[]',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  resolved_at TIMESTAMPTZ NULL
);

CREATE INDEX lifecycle_issues_customer_id_idx ON lifecycle_issues(customer_id, status);
```

#### `oob_lxc_subscriptions` (NEW)

```sql
CREATE TABLE oob_lxc_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  server_id UUID NOT NULL REFERENCES servers(id) ON DELETE CASCADE UNIQUE,
    -- 1:1 with server
  lxc_node TEXT NOT NULL,
    -- e.g., 'pv2'
  lxc_vmid INT NOT NULL,
  public_ip INET NOT NULL,
  console_url TEXT NULL,
  status TEXT NOT NULL DEFAULT 'provisioning'
    CHECK (status IN ('provisioning','ready','failed','destroyed')),
  provisioned_at TIMESTAMPTZ NULL,
  last_login_at TIMESTAMPTZ NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

### `modules/customer/billing` — 1 more NEW table

#### `power_usage_log`

```sql
CREATE TABLE power_usage_log (
  id BIGSERIAL PRIMARY KEY,
  server_id UUID NOT NULL REFERENCES servers(id) ON DELETE CASCADE,
  watts REAL NOT NULL,
  polled_at TIMESTAMPTZ NOT NULL,
  source TEXT NOT NULL
    CHECK (source IN ('pdu_snmp','pdu_http','manual_estimate')),
  invoice_id UUID NULL,
    -- set when this row is included in a Stripe usage report
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX power_usage_log_server_polled_idx
  ON power_usage_log(server_id, polled_at DESC);
CREATE INDEX power_usage_log_uninvoiced_idx
  ON power_usage_log(server_id) WHERE invoice_id IS NULL;
```

---

## Migration order (matters)

1. `customers` alters (gives `status='guest'` so `chat_sessions.customer_id` can FK)
2. `chat_sessions`
3. `acknowledgment_events` (FKs `chat_sessions`)
4. `orders` (after `customers`, before `servers` can FK)
5. `servers` alters
6. `customer_consent` (FK `servers`)
7. `onboarding_checklists` alter + `checklist_items` + `lifecycle_issues` + `oob_lxc_subscriptions`
8. `power_usage_log`
9. `tax_certificates` (after `chat_sessions` for the optional FK)

Each module's migrations live under `modules/<tier>/<module>/db/migrations/` per V2 convention. Per `project_colo_v2.md`'s known quirk: submodule migration dirs need explicit registration in `modules/conftest.py`'s `_bootstrap_schema` fixture for tests to pick them up. Add registrations for: `order_chat`, `onboarding`, `tax_certificates`.

---

## Cross-cutting invariants

1. **Every customer-scoped table FKs to `customers(id) ON DELETE CASCADE.** Customer-isolation rule from `feedback_customer_isolation.md`.
2. **All popup fetchers in `order_chat/api/popup_fetchers.py` and `onboarding/api/popup_fetchers.py` take `customer_id` positionally from the validated JWT** — never from caller input (V1 Module 3a invariant 3).
3. **No table has a `customer_id` column writable by a non-admin tool call.** Vera's tool definitions in both modules accept zero `customer_id` parameters (V1 Module 3a invariant 4).
4. **`chat_sessions` is the only table with `customer_id NULL` allowed.** It's the pre-guest-creation state. The first email submission writes the customer row + back-fills `chat_sessions.customer_id`. After that, every other table requires a real `customer_id`.
5. **Acknowledgment, consent, and tax-cert rows are immutable** in their own tables — the source of truth even if `chat_sessions.state` JSON is corrupted. Updates create new rows (`customer_consent`) or insert new events (`acknowledgment_events`); never mutate.

---

## Aggregator views (read-only)

```sql
CREATE VIEW v_customer_lifecycle_summary AS
SELECT
  s.id AS server_id,
  s.customer_id,
  s.tier,
  oc.id AS checklist_id,
  oc.phase,
  oc.status AS checklist_status,
  COUNT(ci.id) FILTER (WHERE ci.status = 'pending') AS pending_items,
  COUNT(ci.id) FILTER (WHERE ci.status = 'confirmed') AS confirmed_items,
  COUNT(ci.id) FILTER (WHERE ci.status = 'failed') AS failed_items,
  COUNT(li.id) FILTER (WHERE li.status = 'pending_approval') AS pending_issues,
  oc.created_at AS checklist_created_at,
  oc.completed_at AS checklist_completed_at
FROM servers s
JOIN onboarding_checklists oc ON oc.server_id = s.id
LEFT JOIN checklist_items ci ON ci.checklist_id = oc.id
LEFT JOIN lifecycle_issues li ON li.server_id = s.id
GROUP BY s.id, s.customer_id, s.tier, oc.id, oc.phase, oc.status, oc.created_at, oc.completed_at;
```

Used by `/api/me/lifecycle` and `/api/me/dashboard`. Customer-scoped via `WHERE customer_id = $1` parameter at fetcher layer. Not a materialized view (data changes too often during onboarding).

---

## Storage outside Postgres

- **Resale cert PDFs** and **lifecycle issue photos** in local filesystem under `/var/lib/colo-v2/uploads/{customer_id}/...` (per-customer directory enforced by code; matches V1 `custom_isos` pattern from CLAUDE.md Module 11j).
- NOT S3 in v1; can move later. Backup is part of the existing `colo-v2` PG-snapshot story.
- File ownership: backend container user. Permissions: `0700` on customer dirs, `0600` on files.
- Cleanup: cron deletes orphaned files (no DB row references them) older than 30 days.

---

## Estimated row counts at steady state (rough)

Used to size indexes appropriately:

| Table | Rows | Growth rate |
|-------|------|-------------|
| `chat_sessions` | ~10K active + ~50K abandoned/expired (TTL 30d) | ~500/day |
| `acknowledgment_events` | ~50K total | ~1500/day |
| `customer_consent` | ~5K (one per managed server) | ~10/day |
| `tax_certificates` | ~500 (only resellers) | ~5/day |
| `orders` | ~10K | ~50/day |
| `checklist_items` | ~70K (7 items × ~10K orders) | ~350/day |
| `lifecycle_issues` | ~1K | ~5/day |
| `oob_lxc_subscriptions` | ~2K (only OOB-tier) | ~5/day |
| `power_usage_log` | ~80M (8760 hrs × 10K servers) | ~240K/day |

`power_usage_log` is the only high-volume table — partitioned by month at scale (defer to year-2 when it actually matters).
