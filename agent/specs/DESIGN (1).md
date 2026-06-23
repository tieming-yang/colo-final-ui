# ColoAgents V2 — DESIGN.md

> Drop this file into Claude Design (`npx getdesign@latest add ./DESIGN.md` or paste into
> the Claude Design onboarding). Claude will scaffold tokens, components, and previews
> from this spec. Keep the file at `docs/design/DESIGN.md` so it stays under version control.

**Product:** ColoAgents V2 — a security-first colocation/automation platform with three
AI personas (Vera = customer, Charles = admin, Adam = owner/system). Dark-first,
conversation-first, chat-and-canvas workflow.

**Stack target:** React 18/19 + Vite 6 + **Tailwind 4** (`@theme` directive, CSS-first,
no `tailwind.config.js`) + minimal shadcn-style primitives already in
`frontend/src/components/ui/`.

---

## 1. Visual Theme & Atmosphere

**One line:** Warm, trustworthy, thoughtfully restrained — Anthropic's editorial
quietness, applied to a dark terminal-adjacent operator surface.

**Mood:**
- Calm density, not marketing polish. This is a tool operators live inside.
- Content-first: data tables, chat, status KPIs — decoration never competes.
- A single warm terracotta accent does the heavy lifting. Blue and green are reserved
  for per-persona accents, not general UI.
- Dark-first. Light mode is a mirror image, not the default.

**Rhythm:** 8-pt spacing grid, 4-pt half-step allowed. No 3/5/7/9.

**Density:** Operator-dense. Prefer one-line rows, tight tables, tabular numerals.
Reserve whitespace for section boundaries, not row padding.

---

## 2. Color Palette & Roles

All colors are defined once as Tailwind 4 `@theme` tokens. Aliases follow shadcn semantic
naming so primitives keep working.

### Raw palette (Anthropic brand, verbatim)

| Role         | Hex       | Use |
|--------------|-----------|-----|
| Dark         | `#141413` | Surface-0, darkest ground |
| Light        | `#faf9f5` | Light-mode surface, inverted text on dark |
| Mid Gray     | `#b0aea5` | Muted text, disabled, secondary icons |
| Light Gray   | `#e8e6dc` | Subtle panels, light-mode dividers |
| Orange       | `#d97757` | Primary accent — Vera (customer) + CTAs |
| Blue         | `#6a9bcc` | Secondary accent — Charles (admin) |
| Green        | `#788c5d` | Tertiary accent — Adam (owner/system) |

### Dark-mode surface ladder (derived, not Anthropic-canonical)

| Token             | Value      | Notes |
|-------------------|------------|-------|
| `--surface-0`     | `#141413`  | App background |
| `--surface-1`     | `#1c1b1a`  | Cards, panels |
| `--surface-2`     | `#24231f`  | Elevated cards, modals |
| `--surface-3`     | `#2d2b26`  | Overlays, popovers |
| `--border`        | `#353330`  | Hairline dividers |
| `--border-strong` | `#4a4742`  | Inputs, focused cards |
| `--text`          | `#faf9f5`  | Primary text |
| `--text-muted`    | `#b0aea5`  | Secondary text |
| `--text-subtle`   | `#6f6d66`  | Tertiary, timestamps |

### Semantic tokens (shadcn-compatible, Tailwind 4 syntax)

```css
@theme {
  /* Surfaces */
  --color-background:        #141413;
  --color-foreground:         #faf9f5;
  --color-card:               #1c1b1a;
  --color-card-foreground:    #faf9f5;
  --color-popover:            #24231f;
  --color-popover-foreground: #faf9f5;
  --color-muted:              #24231f;
  --color-muted-foreground:   #b0aea5;
  --color-border:             #353330;
  --color-input:              #353330;
  --color-ring:               #d97757;

  /* Accents (one color, three owners) */
  --color-primary:            #d97757;          /* Vera + CTAs */
  --color-primary-foreground: #141413;
  --color-secondary:          #6a9bcc;          /* Charles/admin */
  --color-secondary-foreground:#141413;
  --color-tertiary:           #788c5d;          /* Adam/system */
  --color-tertiary-foreground:#141413;

  /* Status */
  --color-success:            #788c5d;
  --color-warning:            #d9a057;
  --color-destructive:        #c15c4f;
  --color-info:               #6a9bcc;

  /* Persona chat tokens (used by AIChatSidebar + Typewriter) */
  --color-vera:               #d97757;
  --color-charles:            #6a9bcc;
  --color-adam:               #788c5d;
}
```

### Light-mode mirror (optional, Settings → Appearance)

```css
[data-theme="light"] {
  --color-background: #faf9f5;
  --color-foreground: #141413;
  --color-card:       #ffffff;
  --color-border:     #e8e6dc;
  --color-muted:      #f3f1e9;
}
```

**Usage rules:**
- **Primary accent (Orange) only for:** primary CTAs, active nav, Vera chat bubbles,
  focus ring. Not for informational badges.
- **Blue** is Charles-only in chat contexts; outside chat it marks admin-scope UI.
- **Green** is Adam-only; outside chat it marks system-scope UI + success states.
- **Never** apply two accents in the same card. One card = one accent.

---

## 3. Typography Rules

### Fonts (Anthropic brand-guidelines, verbatim)

- **Display / Headings:** `Poppins` — weights 400, 500, 600. Fallback: `Arial, sans-serif`.
- **Body:** `Lora` — weights 400, 500, 600, italic. Fallback: `Georgia, serif`.
- **Mono / Tabular / Data:** `JetBrains Mono` — weights 400, 500. Fallback: `ui-monospace, "SF Mono", Menlo, monospace`.

**Load order:** `@import` Poppins + Lora from Google Fonts at the top of `index.css`,
subset `latin`. JetBrains Mono optional (add when we ship the ops console).

### Type scale (1.250 major-third, capped at 30px)

| Token         | Size / Line        | Weight | Use |
|---------------|--------------------|--------|-----|
| `text-2xs`    | `10px / 14px`      | 500    | Table micro-labels, shortcut chips |
| `text-xs`     | `12px / 16px`      | 500    | Metadata, timestamps |
| `text-sm`     | `14px / 20px`      | 400    | Default body + table rows |
| `text-base`   | `16px / 24px`      | 400    | Page body / chat text |
| `text-lg`     | `18px / 28px`      | 500    | Card titles |
| `text-xl`     | `20px / 28px`      | 500    | Section headings |
| `text-2xl`    | `24px / 32px`      | 600    | Page title |
| `text-3xl`    | `30px / 36px`      | 600    | Dashboard hero (rare) |

### Family assignments

- **Headings ≥ 18px → Poppins.** Below 18px stays Poppins but drops to 500.
- **Running prose, chat messages, knowledge-base articles → Lora.**
- **Numbers in tables, KPIs, price, bandwidth, port counts → JetBrains Mono**
  (or `font-variant-numeric: tabular-nums` on a Poppins fallback).
- **Buttons + form controls → Poppins 500.**

### Rules

- Never mix Poppins and Lora inside a single paragraph.
- Lora is the "voice" font — it carries anything Claude says, anything a customer reads.
- Tracking: `-0.01em` on headings ≥ 24px; default elsewhere.
- **No italic outside Lora.** No underlines except `<a>` on hover.

---

## 4. Component Stylings

Every primitive below already exists (or is about to) in
`frontend/src/components/ui/`. Claude Design should regenerate matching preview cards,
not new primitives.

### Buttons

| Variant       | Bg                  | Fg                  | Border          | Hover                      |
|---------------|---------------------|---------------------|-----------------|----------------------------|
| `primary`     | `--color-primary`   | `--color-primary-foreground` | none     | darken 6%                  |
| `secondary`   | `--color-card`      | `--color-foreground`| `--color-border`| bg `--color-muted`         |
| `ghost`       | transparent         | `--color-foreground`| none            | bg `--color-muted`         |
| `destructive` | `--color-destructive`| `#faf9f5`          | none            | darken 6%                  |
| `link`        | transparent         | `--color-primary`   | none            | underline                  |

- **Height:** `h-9` (36px) default, `h-8` compact, `h-10` prominent.
- **Radius:** `6px` (`rounded-md`). No pill buttons.
- **Focus:** 2px ring using `--color-ring`, 2px offset.
- **Loading:** swap label for `ThinkingIndicator` (3-dot, 400ms cycle).

### Inputs / Textareas

- Bg `--color-surface-1`, border `--color-border`, focus border `--color-ring`,
  focus ring `--color-ring / 30%`.
- Radius `6px`. Height `h-9`. Font Poppins 500.
- Placeholder `--color-text-subtle`.
- Error state: border `--color-destructive`, helper text below in `text-xs` red.

### Cards

- `bg-card border border-border rounded-lg p-5`.
- Title row: Poppins 500 `text-lg`, subtitle `text-sm text-muted-foreground`.
- Dividers inside cards: `border-t border-border -mx-5 px-5`.
- **Hover:** only if the whole card is interactive — lift border to `border-strong`,
  no shadow change.

### Chat — AIChatSidebar (V2-specific)

- Right-docked panel, `width: 440px` desktop / full-screen sheet on mobile.
- Header: persona avatar (32×32 circle, persona color), persona name Poppins 500,
  model badge (Gemini · flash) `text-xs text-muted`.
- Message bubbles:
  - **User:** right-aligned, `bg-muted`, radius `12px`, max-width 85%.
  - **Assistant:** left-aligned, **no bubble** — Lora text flowing against surface-0,
    separated by 16px vertical gap. Only timestamps, tool-call chips, and popup refs
    sit in their own rows.
- **ThinkingIndicator:** three 4px dots, `--color-primary` for Vera /
  `--color-secondary` for Charles / `--color-tertiary` for Adam, 400ms fade loop.
- **Typewriter:** 15–35ms per char, cursor `▌` in persona color, blink 1Hz.
- **Popup refs** (our pop_onto_desk tool): inline chips that expand the PopupStack —
  terracotta dot + tool name + subject, Poppins 500 `text-sm`.
- Composer: bottom-docked, 1 line → auto-grow 6 lines max. Send = Enter,
  Shift+Enter = newline.

### Popups (PopupStack)

- Stack right-to-left across the desk area (`right: 24px, bottom: 24px`, gap 12px).
- Each card `280px` wide, `bg-card`, border `--color-border`, radius `10px`,
  shadow `--shadow-md`.
- Header: 24×24 icon, Poppins 500 `text-sm`, close `×`.
- Body: `text-sm` Lora, max 3 lines before a "View" link opens the full page.

### Tables

- `border-collapse`, rows `h-10`, header Poppins 500 `text-xs uppercase tracking-wide text-muted`.
- Row hover bg `--color-muted`.
- Zebra OFF by default (too busy). Use a single `border-b border-border` on each row.
- Numbers right-aligned + `font-variant-numeric: tabular-nums`.
- Empty state: centered Lora italic `text-muted-foreground` with a short, specific
  sentence ("No servers yet — spin one up from the Storefront."). No stock illustrations.

### Badges / Pills

- Height `h-5`, `px-2`, radius `4px`, `text-2xs` Poppins 500 uppercase.
- **Status variants** use 15% tint of the semantic color over `--color-surface-1`:
  success (green), warning (amber), error (red), info (blue), muted (gray).

### Nav — Shell / AdminShell / SystemShell

- **Left rail** `w-[200px]` desktop, collapsible to `w-14` icons-only.
- Logo at top (32px), nav items `h-9`, active state = `bg-muted` + 2px left bar in
  persona accent (primary for customer, secondary for admin, tertiary for system).
- Section headers Poppins 500 `text-xs uppercase tracking-wide text-muted`, 8px top margin.
- Bottom: user chip with avatar + role badge.

### KPI Tiles (Dashboard)

- Grid `grid-cols-4 gap-4` desktop, 2-up tablet, 1-up mobile.
- Each tile `p-5 bg-card border border-border rounded-lg`.
- Label top: `text-xs uppercase tracking-wide text-muted`.
- Number: JetBrains Mono 600, `text-3xl`, tabular.
- Delta chip bottom-right: tiny arrow + `text-2xs` green/red.

---

## 5. Layout Principles

### Grid

- **Container max-width:** `1440px` for dashboards, `1120px` for marketing/storefront,
  `720px` for settings/forms.
- **Columns:** CSS-grid, `gap-6` (24px) default, `gap-4` for dense.
- **Gutters:** page has `px-6` desktop, `px-4` mobile.

### Spacing scale (8-pt, 4-pt half allowed)

`0, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96`

### Page shell

```
┌─────────────────────────────────────────────────────────┐
│ LEFT RAIL (200px)     MAIN (flex)          CHAT (440px) │
│                                                         │
│  • Nav                Page header          Vera/Charles │
│  • Sections           Content              /Adam        │
│  • User chip          ...                  PopupStack   │
│                                            overlays     │
└─────────────────────────────────────────────────────────┘
```

- Chat is always reachable (floating ⌘K if collapsed).
- PopupStack floats above main, below chat, anchored bottom-right of main.
- Page header = breadcrumb + title + primary action (if any).

### Whitespace rhythm

- 48px between major sections.
- 24px between cards.
- 16px between rows inside a card.
- 8px between label and control.

---

## 6. Depth & Elevation

Dark UI — use **border contrast**, not shadow, to indicate elevation. Shadows are
reserved for overlays (popovers, modals, toasts).

| Token         | Value                                           | Use |
|---------------|--------------------------------------------------|-----|
| `--shadow-sm` | `0 1px 2px rgb(0 0 0 / 0.25)`                    | Hover-raised cards only |
| `--shadow-md` | `0 6px 16px rgb(0 0 0 / 0.32)`                   | PopupStack, dropdowns |
| `--shadow-lg` | `0 24px 48px rgb(0 0 0 / 0.45)`                  | Modals, command palette |
| `--shadow-glow-primary` | `0 0 0 1px #d97757, 0 0 24px #d9775722`| Active Vera chat focus (rare) |

**Radius scale:** `4, 6, 10, 14, 20, 9999`. Default `6px`. Never mix radii within one card.

---

## 7. Do's and Don'ts

**Do:**
- Use Lora for anything a human reads aloud. It IS the voice.
- Keep one accent per card.
- Use tabular numerals in every table column that holds a number.
- Collapse long operator lists into filterable tables, not masonry.
- Pair each empty state with one specific next action.
- Let Claude (persona) sign assistant messages with an icon, not a name.

**Don't:**
- Don't use gradients. No hero gradient, no card gradient, no button gradient.
- Don't use orange for anything other than the primary accent + Vera.
- Don't add blue "info" cards to customer-facing surfaces — blue belongs to Charles.
- Don't add purple. Purple is not in the palette.
- Don't use shadow to indicate a button is pressed — use inset border instead.
- Don't animate at durations > 180ms. Fast, quiet motion.
- Don't use emoji in product UI (warning banners, toasts, KPIs). Emoji are chat-only.
- Don't put Poppins inside a chat bubble. Chat is Lora's job.
- Don't round pills to full radius on non-badge components.

---

## 8. Responsive Behavior

**Breakpoints:**

| Name | Min width | Behavior |
|------|-----------|----------|
| `sm` | 640px  | Mobile portrait — single column, chat full-screen sheet |
| `md` | 768px  | Tablet — left rail collapses to icons, chat overlay |
| `lg` | 1024px | Laptop — left rail expanded, chat as 360px overlay |
| `xl` | 1280px | Desktop — three-pane (rail + main + chat) |
| `2xl`| 1536px | Wide desktop — container maxes at 1440px |

**Touch targets:** minimum 40×40px on mobile; buttons grow to `h-10` below `md`.

**Chat:** becomes a full-height bottom sheet below `md`, slides up from the composer.

**Tables:** below `md`, collapse to card-per-row layout, keys on the left.

---

## 9. Agent Prompt Guide

Paste any of these directly into Claude Design / Claude Code to regenerate matching
artifacts.

**To scaffold a new page:**
> Generate a ColoAgents V2 admin page following `docs/design/DESIGN.md`. Page purpose:
> [describe]. Use the AdminShell wrapper, page header with breadcrumb + title +
> primary action, then a data table (Poppins 500 headers, JetBrains Mono numbers,
> border-collapse, no zebra). Empty state: Lora italic + one specific CTA. No
> gradients, no emoji, no shadow on cards.

**To scaffold a chat surface:**
> Build a [Vera/Charles/Adam] chat panel using `AIChatSidebar`. User bubbles are
> `bg-muted` right-aligned. Assistant messages have NO bubble — Lora text flows
> against surface-0. ThinkingIndicator uses the persona accent color. Typewriter
> at 20ms/char with a `▌` cursor in the persona color. Popup refs render as chips
> that route to `PopupStack`.

**To restyle an existing shadcn component:**
> Rewrite this component to match `docs/design/DESIGN.md`: swap any default
> radius to 6px, any default font to Poppins (headings) / Lora (prose), remove
> shadows except on overlays, use `--color-primary` only for primary actions +
> focus ring.

**To generate a dashboard KPI grid:**
> 4-tile KPI grid (responsive 4→2→1). Each tile is `p-5 bg-card border border-border
> rounded-lg`. Label `text-xs uppercase tracking-wide text-muted`. Value JetBrains
> Mono 600 `text-3xl` tabular. Bottom-right delta chip: tiny arrow + `text-2xs`
> green if positive, red if negative.

**To generate a form:**
> Settings-style form, max-width 720px, label above control, 8px gap. Inputs
> `h-9` with `--color-ring` focus. Helper text below in `text-xs text-muted`.
> Errors flip input border + helper to `--color-destructive`. Primary button
> bottom-right, secondary "Cancel" to its left as ghost.

---

## 10. AI Components (v0.56+ additions)

Since v0.51 the AI surface area grew from "Vera/Charles/Adam chat" to a full
two-tier system (cheap-router + optional CC in an LXC CT). These components
live under `frontend/src/components/ai/` and extend the chat primitives in §4.

### Tier toggle (Cheap | CC) — in chat headers

Pill toggle, 2 segments. Active segment uses the persona's accent color as
1px border + `bg-muted`. Inactive segment is `text-muted-foreground`.
Inline with the persona name, right-aligned in the chat header row.

- Only admin and owner chats (Charles, Adam) show this today.
- Customer chat (Vera) is cheap-only; no toggle.
- Labels: `Cheap` + `CC`. A small `⚡` glyph on the CC segment hints at the
  bigger-gun affordance.

### CC Session Panel — `CCSessionPanel.jsx`

Replaces the normal chat pane when user toggles to CC. SSE stream of `Block`
objects. Layout differences from normal chat:

- No user bubble bg. User message is right-aligned Lora at 85% max-width.
- CC output is a VERTICAL STREAM of distinct block components, NOT a single
  rendered response. Each block is a self-contained card or inline element.
- A status strip at the top: `● opened · CT 261 · 10.250.0.61 · 00:03`.
  Dot color = CT state (green=open, amber=idle, red=closed).
- No typewriter animation inside CC. Blocks arrive complete; small "▌" cursor
  on the tail while streaming is still fine.

### Block renderers (4 types, extensible)

All render left-aligned, no bubble, 12px vertical gap between blocks.

- **`CCTextBlock`** — plain Lora prose, `text-base` for assistant voice.
- **`CCThinkingBlock`** — italic `text-sm text-muted-foreground`, prefixed by
  `thinking —`. No accent color. Fades in, not typewriter.
- **`CCToolUseBlock`** — compact card: `bg-card border border-border
  rounded-md p-3`. Header: tool icon (16×16) + tool name Poppins 500
  `text-sm` + "running" badge. Body: collapsible JSON in JetBrains Mono
  `text-xs`. Blue accent (Charles color) as a 1px left bar.
- **`CCToolResultBlock`** — same card shape as ToolUse. Header shows "✓
  completed" (green) or "✗ error" (red border). Body: truncated result.
  "Show full output" expands.

**Future block kinds** (not yet in renderer but reserve the names):
- `consent_request` — inline Grant/Deny prompt (Plan B/C customer CC)
- `budget` — "approaching limit" or "exhausted" banner
- `escalation` — "routing to human tech" marker

Keep each renderer under 80 LOC. They're meant to be re-skinned later.

### Admin AI Router cockpit — `/admin/ai-router`

Three stacked cards at `max-w-4xl`:

1. **Settings card** — cc_direct toggles for Charles + Adam, plus concurrency
   cap number inputs (`cc_max_concurrent_total`, `cc_max_concurrent_per_admin`).
   Onblur save pattern. Owner-only mutation.
2. **Active CC sessions card** — live list of open sessions with persona
   name, vmid, IP, age (m+s format), and a `Force close` ghost button. Polls
   every 10s.
3. **Last 24h cost card** — two tile split:
   - Left: "Claude Code (equivalent)" — `equivalent_usd`, calls count, small
     copy "billed against your Max subscription"
   - Right: "Cheap router (actual)" — `actual_usd`, calls count, "Gemini /
     Anthropic per-token"

All numbers JetBrains Mono 600. Cost formatted with 4 decimals.

---

## 11. Autonomous Care Components (v0.59+ — mostly specced, partial built)

The managed-service product (Watch $4.99/mo + Managed $19.99/mo + physical
hands $150/hr). Most of these are in the spec at
`docs/superpowers/specs/2026-04-24-autonomous-server-care-design.md` and are
not yet built in the frontend — this §11 is the target design language.

### Enrollment form (three-part signed doc)

Single scrollable page, max-width 720px. Three clearly delimited sections
with section headers in Poppins 500 `text-lg`, dividers between:

**Part A — AI Scope**
- SKU tier picker: radio cards (2), Watch vs Managed, with price + blurb
- Preset picker: radio cards (4), Conservative / Standard / Aggressive / Custom
- If Custom selected: action-class checkboxes appear below
- Maintenance window: day-range + time-range rows, add-more pattern
- `emergency_override` boolean (default on)

**Part B — Physical Hands Authorization**
- Category checkboxes (Drive swap, Cable reseat, PSU/fan, Physical reboot,
  Relocation, Emergency data-loss dispatch, Other).
- Each checked row reveals a `cap_per_incident_usd` number input
- Header paragraph in Lora italic `text-sm text-muted-foreground`: "Physical
  work is billed at $150/hr, 15-min minimum, only dispatched within categories
  you pre-authorize here or after explicit per-incident YES."

**Part C — Notifications**
- Email (required)
- SMS (optional, strongly recommended, shown as `text-xs` hint)
- Notification level radio: `every_action` / `escalations_only` / `weekly_digest`

**Signature footer**
- `[ ]` "I agree to the scope above and authorize Norxis to act within it.
  Actions outside this scope will NEVER be performed without my explicit
  consent."
- Primary button: "Sign and enroll srv-{name}"
- Versioning visible: if amending, show "Amending v3 → v4" in subtle text.

### Scope status badges

Everywhere an enrolled server surfaces (list views, detail views), show a
**tier badge** and (if Manage/Manage+) a **preset badge**:

Tier badge (`h-5` pill, `text-2xs` Poppins 500 uppercase):
- Watch ($4.99): `--color-muted` bg, `--color-secondary` border-1
- Manage ($14.99): `--color-surface-1` bg, `--color-primary` border-1
- Manage+ ($19.99): `--color-surface-1` bg, `--color-primary` border-1 PLUS tiny
  `+` suffix in badge text; small `🛟` glyph ONLY for Manage+ to signal the human backstop
- Unenrolled: `--color-muted` bg, `--color-text-subtle`, no border

Preset badge (shown next to tier badge when Manage or Manage+):
- Conservative: `--color-tertiary` border-1, subtle (minimal AI autonomy)
- Standard: `--color-primary` border-1
- Aggressive: `--color-primary` border-1, `⚡` glyph prefix (most AI autonomy)
- Custom: `--color-mid-gray` border-1 with `✱` glyph

Never show both tier and preset badges for Watch tier (observe-only, no preset
applies).

### Ops incident timeline

Dense single-column list. Each row:

```
[● icon]  [timestamp]  [kind badge]  [short summary]          [action chip]
          JetBrains    Poppins 500   Lora text                ghost button
          Mono 500     text-2xs       text-sm                  if actionable
```

- Icon dot color = kind:
  - `heartbeat_check` = `--color-text-subtle` (dim — these are 95% of rows)
  - `anomaly` = `--color-warning`
  - `action` = `--color-primary`
  - `escalation` = `--color-info`
  - `resolution` = `--color-success`
  - `out_of_scope` = `--color-warning` (with subtle border)
  - `physical_dispatch` = `--color-destructive`
- Row height `h-9`. No padding beyond 8px. Tabular numerals in timestamps.
- Filter chips at the top: "All / Anomalies / Actions / Out-of-scope".
- Below `md`, collapse to vertical cards with the timestamp as label.

### Playbook card

In the admin playbook-management view (future):

- `bg-card border border-border rounded-md p-4`
- Header row: pattern_desc in Poppins 500 `text-sm` + state badge + apply
  count ("applied 12x / succeeded 12x" as `text-xs text-muted`)
- Body: trigger_conditions JSON preview in JetBrains Mono `text-xs`, max 4
  lines, expand for full
- Footer: customer scope (name or "Global") + source (CC / Human / Draft)
- Hover: border lifts to `border-strong`
- State mapping:
  - `draft` = amber-border pill top-right
  - `proven` = green-border pill
  - `human_reviewed` = blue-border pill with "✓ human" affordance
  - `deprecated` = gray, strikethrough header

### Out-of-scope notification (email template) — spec §6.1

This is the product surface that IS rendered server-side (not React). But the
language must match the design voice — **peace-of-mind calm, never alarm**.

- Subject line: `[Action needed] {hostname}: {summary}` — sentence-case, not all caps
- Body: plain text (not HTML) for the MVP. Deliberately ops-terminal feel.
- Fix command isolated in its own line prefixed `$ ` so it's copy-paste ready.
- "Why we didn't do it for you" section is the LOAD-BEARING explanation —
  Lora-voice warmth applied to operator-clarity. Never apologize for
  respecting scope; just state the reason.
- Always include pattern history if available + scope-expansion CTA link.

**Voice rules for notifications** (applies to every alert, banner, report):
- **Calm, not urgent.** The customer bought peace of mind. If we panic, we
  broke the promise. Even at 3am with a server down, the voice stays steady.
- **Inform, don't alarm.** "nginx died at 03:14 UTC" not "⚠️ URGENT: YOUR
  SERVER IS DOWN". No capital-lock, no red banners, no alarm siren emojis.
- **Actionable always.** Every message ends with what the customer can do.
  Copy-paste fix command, scope-expansion link, or explicit "no action
  needed from you — here's what we did."
- **Anti-ticket-bounce.** Never say "please open a ticket." If we need a
  ticket, we open it for them. They should never feel like they're
  navigating bureaucracy.
- **Sip-of-coffee digestibility.** Weekly digest reads like morning coffee,
  not like a compliance report.

SMS template is 320-char capped, essential fix command preserved verbatim.

### Customer dashboard AI Troubleshooter card (future)

Future Plan D build. Target shape:

- Title: "AI Troubleshooter"
- Row 1: enrolled server count + monthly cost summary
- Row 2: budget bar (if Watch/Managed): `$3.42 / $19.99 used this month`
- Row 3: recent incident chip row (last 5, horizontal scroll)
- Row 4: scope-expansion prompts (AI-surfaced) — "We saw 4 out-of-scope
  nginx restarts this month. Expand scope for safe_restart?"
- Primary action button: "Enroll a new server"

---

## 12. Consent UX Pattern — "No YES = HARD NO"

This is the load-bearing philosophy for every action UX in V2.

Applied everywhere a permission choice exists:

- Default posture is **refuse**, never ambiguously permit.
- Affirmative actions require an explicit checkbox (never pre-checked) + an
  action button that names the consequence ("Sign and enroll", "Approve +
  dispatch", "Authorize $150/hr human work").
- Cancel always exists and is always visually easier to find than proceed.
- Silence or timeout = cancel, never proceed.
- A "per-incident consent" prompt (when something is out-of-scope but customer
  might opt in once) uses this exact pattern:

```
Your scope does NOT authorize {action_class} on {hostname}.
We recommend: $ {fix_cmd}

[ ] I authorize this one-time action, $X estimated cost.
[Cancel]                                   [Authorize & run]
```

Cancel is a ghost button on the left. Authorize is primary on the right. If
the cost is > $0, it's ALWAYS shown numerically in the checkbox label. No
hidden charges.

This pattern applies to:
- Enrollment sign-off
- Out-of-scope in-app prompts (future, Plan C)
- Physical dispatch approval (future)
- OOB Agent CT provisioning (future seed #10)

---

## 13. Agent Prompt Guide additions (v0.56+ surfaces)

**To scaffold a CC block renderer:**
> Build a `CC{Kind}Block` renderer under `frontend/src/components/ai/blocks/`.
> Left-aligned, no bubble. If it's a tool call or tool result, use the
> compact card pattern from §10. Keep under 80 LOC. Accent color: blue-border
> for Charles contexts, green for Adam, orange for Vera.

**To scaffold the enrollment form:**
> Build the Autonomous Care enrollment form at `frontend/src/pages/customer/
> AutonomousCareEnroll.jsx`. Three sections per §11: AI scope (preset radios),
> physical hands authorization (category checkboxes with cap inputs),
> notifications. Max-width 720px. Signature footer MUST have uncheck-by-default
> consent box. Use the consent UX pattern from §12 — no YES = HARD NO.

**To scaffold the ops timeline:**
> Build the incident timeline at `frontend/src/pages/customer/OpsTimeline.jsx`.
> Dense single-column list, row height `h-9`, timestamps JetBrains Mono,
> color dots per kind (§11). Filter chips at top. Collapse to cards below md.

**To scaffold the AI Router admin cockpit:**
> Build `/admin/ai-router` with three stacked cards per §10: settings (cc_direct
> toggles + caps), active sessions (live list + force-close), last 24h cost
> (equivalent_usd vs actual_usd tiles). Numbers JetBrains Mono 600, 4-decimal
> format.

---

## Meta

- **Source palette:** Anthropic brand-guidelines (github.com/anthropics/skills).
- **DESIGN.md format:** VoltAgent `awesome-design-md` 9-section schema
  (extended to 13 sections for V2-specific AI + Autonomous Care surfaces).
- **Drop-in:** safe to feed to Claude Design verbatim.
- **Last updated:** 2026-04-24 — aligned to V2 **v0.59.0** (Autonomous Care
  Foundation). Extended with §§ 10–13 covering CC tier-toggle + Session Panel
  + block renderers (v0.56), Admin AI Router cockpit (v0.56), SSH
  credentials page (v0.58), Autonomous Care enrollment + ops timeline +
  scope badges + playbook cards + out-of-scope notification (v0.59 spec),
  and the Customer-always-#1 consent UX pattern.

**Version timeline since last DESIGN.md update:**
- v0.51.0 — initial DESIGN.md
- v0.53.0 — admin CC chat endpoints
- v0.55.0 — real CC in LXC CT (Plan 64)
- v0.55.1 — private vmbr-cc network
- v0.56.0 — CC frontend + admin cockpit + billing
- v0.57.0 — CC concurrency caps
- v0.58.0 — active MCP tool bridge + SSH vault + IPMI tools
- v0.59.0 — Autonomous Care Plan A Foundation
