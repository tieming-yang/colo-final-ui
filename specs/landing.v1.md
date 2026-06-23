# ColoAgents — Landing Page

### Hero + Protection + Fully AI Managed

_Drop-in markdown for the front page. Each section is structured to render as a full-width hero with supporting copy, visuals, and a CTA._

---

## SECTION 1 — HERO

```
[Background: subtle hexagonal mesh pattern, deep navy gradient]
[Center: ColoAgents hexagonal globe logo, large]
```

# The first colocation

# Protected by AI.

# Managed by AI.

> Your traffic arrives clean. Your server fixes itself.
> A 24/7 AI sysadmin for less than a single hour of human labor.

**[Get Started — $4.99/month]** **[See How It Works]**

---

_subtle proof line below the fold:_

> No firewall to configure. No sysadmin to hire. No phone calls at 3 AM.

---

## SECTION 2 — PROTECTED BY AI

```
[Visual: animated hexagonal globe with red attack particles dissolving
on the outer mesh — they never reach the inner sphere]
```

### Protected by AI

# 99.5% of attacks blocked

# before they reach your server.

Every IP at ColoAgents is filtered in real time by **SwarmTrap** — our machine learning threat intelligence system that operates at the network level, inside our datacenter, between the internet and your hardware.

You don't configure anything. You don't install anything. You don't even see the attacks.

You just rack your server and your traffic arrives clean.

---

**Why this works when firewalls fail:**

| Traditional Firewall                                   | ColoAgents Protection                                       |
| ------------------------------------------------------ | ----------------------------------------------------------- |
| Signature-based — needs updates after every new attack | Behavioral classification — catches novel attacks instantly |
| Lives on your server — attackers reach it first        | Lives in our network — attackers never reach you            |
| You configure rules                                    | We protect by default                                       |
| Your problem to maintain                               | Our job, 24/7                                               |
| Costs $5,000+ for enterprise hardware                  | $4.99 per IP per month                                      |

---

**Encrypted? AI-powered? Zero-day?**

The new generation of attacks adapts faster than any signature database can update. Encrypted payloads hide from inspection tools. AI-powered probes mutate every request.

SwarmTrap doesn't care. It identifies attackers by behavior, not by signature. By the time a new attack pattern hits one customer, the model has learned it — and every other customer is already protected.

---

**The data flywheel:**

Every customer at ColoAgents makes the network smarter. Every attack we block teaches the model. Every new customer benefits from every previous customer's protection.

> **The longer ColoAgents runs, the harder it is to attack a ColoAgents customer.**

---

**$4.99 per protected IP. Per month. That's it.**

No setup fees. No tier games. No "enterprise" version with the features that should have been included.

**[Protect a Server Now]**

---

## SECTION 3 — MANAGED BY AI

```
[Visual: split screen — left side, a peaceful person sleeping;
right side, a dashboard showing "MySQL leak at 3:47 AM.
Restarted service. Stable since." with a green checkmark]
```

### Managed by AI

# Your server fixes itself.

# You sleep through the night.

ColoAgents isn't just a datacenter. It's an AI sysadmin platform.

For **$14.99 per server per month**, Claude monitors your server every 15 minutes, diagnoses problems before they become outages, and fixes them automatically. Restart hung services. Reboot unresponsive servers via IPMI. Apply security patches. Run proven fixes from our library.

You wake up, check your dashboard over coffee, and see this:

> _"MySQL memory leak at 3:47 AM._
> _Restarted service. Stable since 3:51 AM._
> _Full investigation attached."_

A senior sysadmin at $60,000–120,000 a year just did that job for $14.99 a month.

---

**The Managed Service Ladder:**

Choose your level of autonomy.

| Tier        | Price            | What Claude Does                                          | Human Backup                        |
| ----------- | ---------------- | --------------------------------------------------------- | ----------------------------------- |
| **Watch**   | $4.99/server/mo  | Monitors every 30 min. Tells you when something's wrong.  | None — you fix it                   |
| **Manage**  | $14.99/server/mo | Monitors every 15 min. Diagnoses and fixes automatically. | None — Claude resolves it           |
| **Manage+** | $19.99/server/mo | Everything in Manage, plus a human technician on standby. | Yes — escalates if Claude can't fix |

You decide what Claude is authorized to do. Granular checkboxes per server: auto-restart, auto-reboot, auto-patch, auto-apply proven fixes. Off by default. Toggle what you trust. Audit every action.

---

**The proven fix library:**

Every problem Claude solves becomes a known fix. The next time the same problem appears — on your server, or anyone else's — Claude applies the fix in seconds.

> **The longer ColoAgents runs, the better it is at running your server.**

We store problem signatures and solutions. We never store your data. The library benefits every Manage and Manage+ customer.

---

**Bring Your Own AI:**

Already have a Claude Max subscription? ChatGPT Plus? Cursor Pro? You don't need to pay us for AI tokens.

The **OOB Management LXC** at $9.99/month gives you a dedicated Linux container in our datacenter — your own AI-ready management box. Public IP. Private network access to all your servers. Pre-installed MCP bridge for Claude Code, Claude Desktop, Cursor, or any MCP-compatible tool.

Your AI. Your tokens. Our secure infrastructure.

---

**The math is hard to argue with:**

| What               | Traditional          | ColoAgents             |
| ------------------ | -------------------- | ---------------------- |
| Colocation         | $200–500/mo          | From $40/mo            |
| Security           | $300–2,000/mo        | $4.99 per IP           |
| 24/7 sysadmin      | $60K–120K/year       | $14.99 per server      |
| Emergency response | Hope someone answers | AI responds in seconds |

A small business with one server, five IPs, and Manage tier:

**~$80 per month.**

For colocation, AI-cleaned traffic, AND a 24/7 AI sysadmin watching your back.

That's less than most businesses pay for colocation **alone** — with no protection and no sysadmin.

---

**[Start Free Tour]** **[See Full Pricing]**

---

## SECTION 4 — THE CLOSE

> # You can't make money when your server is under attack.
>
> # You can't make money when your server is down.
>
> ## ColoAgents removes both worries.

**Bring your server. We clean your internet. We watch it 24/7.**

**[Get Started — $4.99/month]**

---

_Below the fold: customer testimonials, "as featured in" press logos when available, social proof from WebHostingTalk and Reddit_

---

# Implementation Notes

**Visual hierarchy:**

- Hero: large logo + bold three-line headline + subtext + dual CTA
- Section dividers: full-width with section title in brand orange/blue
- Comparison tables: center-aligned, alternating row backgrounds
- Quote callouts: large pull-quotes with strong typography (think Apple product page)

**Animations to add (when ready):**

- Hexagonal globe rotating slowly in hero background
- Attack particles bouncing off the protection mesh in Section 2 visual
- Counter incrementing showing "attacks blocked today" or similar
- Dashboard mockup with the 3:47 AM message typing in

**Mobile considerations:**

- Hero collapses to two-line headline on mobile: "The first colocation / Protected by AI. Managed by AI."
- Comparison tables become stacked cards
- All CTAs become full-width buttons
- Visual heroes simplify to static images

**A/B test variants to run:**

- Hero subheadline A: "Your traffic arrives clean. Your server fixes itself."
- Hero subheadline B: "A 24/7 AI sysadmin for $14.99/month."
- Hero subheadline C: "Stop configuring firewalls. Stop hiring sysadmins."

**Color palette (from your logo):**

- Deep navy: #0F1B3D (primary backgrounds)
- Steel blue: #2C5AA0 (secondary)
- Ice blue: #B8D4F0 (accents)
- Hexagon highlight: #4A90E2 (interactive elements)
- White on navy for headlines
