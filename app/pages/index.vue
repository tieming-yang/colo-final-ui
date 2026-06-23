<script setup lang="ts">
import { onMounted } from 'vue'
import { ensureGuestSession } from '~/composables/useGuestSession'

definePageMeta({ layout: 'v1' })
const router = useRouter()

// Mint/reuse storefront guest session JWT eagerly
onMounted(() => {
  ensureGuestSession().catch((e) => console.error('[guest session]', e))
})
</script>

<template>
  <div class="relative w-full">
    <!-- SECTION 1 — HERO -->
    <PublicBounded class="min-h-[100svh] flex flex-col items-center justify-center pt-24 pb-16 overflow-hidden relative">
      <!-- Animated Background grid -->
      <PublicHeroBackgroundGrid />

      <!-- Absolute Watermark Visual -->
      <PublicHexGlobeVisual />

      <!-- Hero Typography -->
      <div class="text-center max-w-4xl px-4 z-10 space-y-6">
        <h1 class="hero__heading tracking-tight font-extrabold text-balance">
          <span class="block text-4xl sm:text-5xl md:text-6xl text-foreground font-medium">The first colocation</span>
          <span class="block text-5xl sm:text-6xl md:text-7xl bg-gradient-to-r from-primary via-primary/80 to-brand-secondary bg-clip-text text-transparent mt-2 py-1">
            Protected by AI.<br class="hidden sm:inline" /> Managed by AI.
          </span>
        </h1>

        <!-- Subheadline / Quotes style -->
        <div class="hero__body max-w-2xl mx-auto space-y-4 pt-4">
          <p class="text-lg md:text-xl text-foreground/95 font-medium leading-relaxed italic border-l-2 border-primary/50 pl-4 text-left sm:text-center sm:border-none sm:pl-0">
            "Your traffic arrives clean. Your server fixes itself.<br class="hidden md:inline" />
            A 24/7 AI sysadmin for less than a single hour of human labor."
          </p>
        </div>

        <!-- Dual CTA -->
        <div class="hero__button flex flex-col sm:flex-row items-center justify-center gap-4 pt-6">
          <NuxtLink to="/order" class="buttonLink text-base px-8 py-3 bg-gradient-to-r from-primary/10 to-brand-secondary/10 border-primary/30 text-foreground hover:border-brand-secondary/50 hover:shadow-lg w-full sm:w-auto">
            Get Started — $4.99/month
          </NuxtLink>
          <a href="#features" class="inline-flex items-center justify-center px-6 py-2.5 rounded-full border border-border bg-foreground/5 backdrop-blur-md hover:border-foreground/20 text-muted-foreground hover:text-foreground transition-all text-sm font-medium w-full sm:w-auto">
            See How It Works
            <Icon name="lucide:arrow-down" class="ml-2 w-4 h-4 animate-bounce" />
          </a>
        </div>
      </div>

      <!-- Below the fold proof line -->
      <div class="w-full max-w-3xl mt-20 border-t border-border pt-8 text-center px-4">
        <p class="text-sm font-medium text-muted-foreground tracking-wide uppercase">
          No firewall to configure. No sysadmin to hire. No phone calls at 3 AM.
        </p>
      </div>
    </PublicBounded>

    <!-- SECTION 2 — PROTECTED BY AI -->
    <PublicBounded id="features" class="min-h-[100svh] flex flex-col items-center justify-center border-t border-border bg-background/40">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center w-full">
        <!-- Text Content -->
        <div class="lg:col-span-7 space-y-6">
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-primary/20 bg-primary/5 text-xs font-semibold tracking-wider text-primary uppercase">
            🛡 SwarmTrap Defense
          </div>
          
          <h2 class="text-3xl sm:text-4xl md:text-5xl font-medium tracking-tight text-foreground leading-tight">
            99.5% of attacks blocked <br/>
            <span class="bg-gradient-to-r from-primary to-brand-secondary bg-clip-text text-transparent">before they reach your server.</span>
          </h2>
          
          <p class="text-muted-foreground leading-relaxed text-base sm:text-lg">
            Every IP at ColoAgents is filtered in real time by <strong class="text-foreground font-semibold">SwarmTrap</strong> — our machine learning threat intelligence system that operates at the network level, inside our datacenter, between the internet and your hardware.
          </p>

          <div class="space-y-3 pl-4 border-l border-primary/30 text-muted-foreground text-sm sm:text-base">
            <p>✓ You don't configure anything. You don't install anything.</p>
            <p>✓ You don't even see the attacks.</p>
            <p>✓ You just rack your server and your traffic arrives clean.</p>
          </div>
        </div>

        <!-- Visual / Simulation -->
        <div class="lg:col-span-5 flex justify-center">
          <PublicAttackSimulation class="shadow-2xl hover:scale-[1.02] transition-transform duration-500" />
        </div>
      </div>

      <!-- Comparison Table 1 -->
      <div class="w-full mt-24 space-y-6">
        <div class="text-center">
          <h3 class="text-xl sm:text-2xl font-medium text-foreground">Why this works when firewalls fail</h3>
          <p class="text-muted-foreground text-sm mt-1">Comparing traditional setups to ColoAgents network intelligence</p>
        </div>

        <div class="overflow-x-auto rounded-xl border border-border bg-card/60 backdrop-blur-sm">
          <table class="w-full min-w-[600px] border-collapse text-left text-sm text-muted-foreground">
            <thead>
              <tr class="border-b border-border bg-muted/80 font-semibold text-foreground">
                <th class="p-4 sm:p-5">Feature</th>
                <th class="p-4 sm:p-5 text-muted-foreground/80">Traditional Firewall</th>
                <th class="p-4 sm:p-5 text-primary bg-primary/5">ColoAgents Protection</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-border">
              <tr class="hover:bg-foreground/5 transition-colors">
                <td class="p-4 sm:p-5 font-medium text-foreground">Methodology</td>
                <td class="p-4 sm:p-5">Signature-based — needs updates after every new attack</td>
                <td class="p-4 sm:p-5 bg-primary/5">Behavioral classification — catches novel attacks instantly</td>
              </tr>
              <tr class="hover:bg-foreground/5 transition-colors">
                <td class="p-4 sm:p-5 font-medium text-foreground">Location</td>
                <td class="p-4 sm:p-5">Lives on your server — attackers reach it first</td>
                <td class="p-4 sm:p-5 bg-primary/5">Lives in our network — attackers never reach you</td>
              </tr>
              <tr class="hover:bg-foreground/5 transition-colors">
                <td class="p-4 sm:p-5 font-medium text-foreground">Configuration</td>
                <td class="p-4 sm:p-5">You configure and tune rules</td>
                <td class="p-4 sm:p-5 bg-primary/5">We protect automatically by default</td>
              </tr>
              <tr class="hover:bg-foreground/5 transition-colors">
                <td class="p-4 sm:p-5 font-medium text-foreground">Maintenance</td>
                <td class="p-4 sm:p-5">Your problem to maintain</td>
                <td class="p-4 sm:p-5 bg-primary/5">Our job, monitored 24/7</td>
              </tr>
              <tr class="hover:bg-foreground/5 transition-colors">
                <td class="p-4 sm:p-5 font-medium text-foreground">Pricing</td>
                <td class="p-4 sm:p-5">Costs $5,000+ for enterprise hardware</td>
                <td class="p-4 sm:p-5 bg-primary/5 font-semibold text-primary">$4.99 per IP per month</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Explanatory Copy & Data Flywheel -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-12 w-full mt-24 pt-12 border-t border-border">
        <div class="space-y-4">
          <h4 class="text-lg font-semibold text-foreground">Encrypted? AI-powered? Zero-day?</h4>
          <p class="text-muted-foreground leading-relaxed text-sm sm:text-base">
            The new generation of attacks adapts faster than any signature database can update. Encrypted payloads hide from inspection tools. AI-powered probes mutate every request.
          </p>
          <p class="text-muted-foreground leading-relaxed text-sm sm:text-base">
            SwarmTrap doesn't care. It identifies attackers by behavior, not by signature. By the time a new attack pattern hits one customer, the model has learned it — and every other customer is already protected.
          </p>
        </div>

        <div class="space-y-4 flex flex-col justify-between">
          <div>
            <h4 class="text-lg font-semibold text-foreground">The data flywheel</h4>
            <p class="text-muted-foreground leading-relaxed text-sm sm:text-base">
              Every customer at ColoAgents makes the network smarter. Every attack we block teaches the model. Every new customer benefits from every previous customer's protection.
            </p>
          </div>
          <!-- Pull quote -->
          <blockquote class="border-l-4 border-brand-secondary bg-brand-secondary/5 p-4 rounded-r-lg mt-4">
            <p class="text-base font-semibold text-foreground italic">
              "The longer ColoAgents runs, the harder it is to attack a ColoAgents customer."
            </p>
          </blockquote>
        </div>
      </div>

      <!-- Section 2 Price CTA -->
      <div class="w-full mt-16 p-8 rounded-xl border border-primary/20 bg-gradient-to-b from-primary/5 to-transparent text-center space-y-4">
        <h4 class="text-xl font-bold text-foreground">$4.99 per protected IP. Per month. That's it.</h4>
        <p class="text-muted-foreground text-sm max-w-lg mx-auto">No setup fees. No tier games. No "enterprise" version with the features that should have been included by default.</p>
        <div class="pt-2">
          <NuxtLink to="/order" class="buttonLink px-8 py-2.5">
            Protect a Server Now
          </NuxtLink>
        </div>
      </div>
    </PublicBounded>

    <!-- SECTION 3 — MANAGED BY AI -->
    <PublicBounded id="management" class="min-h-[100svh] flex flex-col items-center justify-center border-t border-border bg-background/60">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center w-full">
        <!-- Visual (Person sleeping + terminal logs) -->
        <div class="lg:col-span-5 order-2 lg:order-1 flex flex-col items-center gap-6">
          <!-- Starry Night Sleeping Visual (Glassmorphic) -->
          <div class="relative w-full max-w-md h-40 rounded-xl border border-border bg-card/60 flex items-center justify-between px-8 overflow-hidden select-none shadow-xl">
            <!-- Twinkling stars -->
            <div class="absolute inset-0 pointer-events-none opacity-20">
              <span class="absolute w-1 h-1 bg-foreground rounded-full top-6 left-12 animate-ping" />
              <span class="absolute w-1.5 h-1.5 bg-primary/40 rounded-full top-20 left-36 animate-pulse" />
              <span class="absolute w-1 h-1 bg-foreground rounded-full top-10 right-20 animate-ping" style="animation-delay: 1.5s;" />
              <span class="absolute w-1 h-1 bg-foreground rounded-full bottom-8 left-24 animate-pulse" style="animation-delay: 0.8s;" />
            </div>

            <!-- Left side: Moon & ZZZ -->
            <div class="flex items-center gap-4 z-10">
              <svg class="w-16 h-16 text-primary drop-shadow-[0_0_8px_var(--ui-primary)] animate-bounce" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1" style="animation-duration: 6s;">
                <path stroke-linecap="round" stroke-linejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" fill="currentColor" />
              </svg>
              <div>
                <p class="text-lg font-semibold text-foreground">Deep Sleep</p>
                <p class="text-xs text-muted-foreground">Server Autonomy On</p>
              </div>
            </div>

            <!-- Right side: animated Zzz letters floating up -->
            <div class="relative h-full w-20 flex flex-col justify-end pb-8 text-primary font-bold z-10 text-right">
              <span class="absolute bottom-16 right-4 text-xs animate-pulse font-mono tracking-wider opacity-60">z<sup>z</sup><sub>z</sub></span>
              <span class="absolute bottom-10 right-8 text-sm animate-pulse font-mono tracking-wider" style="animation-delay: 0.5s;">Z<sup>z</sup></span>
              <span class="absolute bottom-4 right-12 text-lg animate-pulse font-mono" style="animation-delay: 1s;">Z</span>
            </div>
          </div>

          <!-- Typing system logs -->
          <PublicDashboardMockup class="w-full" />
        </div>

        <!-- Text Content -->
        <div class="lg:col-span-7 order-1 lg:order-2 space-y-6">
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-brand-secondary/20 bg-brand-secondary/5 text-xs font-semibold tracking-wider text-brand-secondary uppercase">
            🤖 AI Sysadmin
          </div>
          
          <h2 class="text-3xl sm:text-4xl md:text-5xl font-medium tracking-tight text-foreground leading-tight">
            Your server fixes itself.<br/>
            <span class="bg-gradient-to-r from-brand-secondary to-primary bg-clip-text text-transparent">You sleep through the night.</span>
          </h2>
          
          <p class="text-muted-foreground leading-relaxed text-base sm:text-lg">
            ColoAgents isn't just a datacenter. It's an AI sysadmin platform. For <strong class="text-foreground font-semibold">$14.99 per server per month</strong>, Claude monitors your server status every 15 minutes, diagnoses issues, and acts immediately.
          </p>

          <p class="text-muted-foreground leading-relaxed text-sm sm:text-base">
            Auto-restart hung services, reboot unresponsive hardware via IPMI, apply hotfixes, and deploy secure OS patches. We run proven fixes from our library automatically, resolving outages before they trigger alert logs.
          </p>
        </div>
      </div>

      <!-- Comparison Table 2 (Service Ladder) -->
      <div class="w-full mt-24 space-y-6">
        <div class="text-center">
          <h3 class="text-xl sm:text-2xl font-medium text-foreground">The Managed Service Ladder</h3>
          <p class="text-muted-foreground text-sm mt-1">Choose the exact level of autonomy you want to delegate to Claude</p>
        </div>

        <div class="overflow-x-auto rounded-xl border border-border bg-card/60 backdrop-blur-sm">
          <table class="w-full min-w-[600px] border-collapse text-left text-sm text-muted-foreground">
            <thead>
              <tr class="border-b border-border bg-muted/80 font-semibold text-foreground">
                <th class="p-4 sm:p-5">Tier</th>
                <th class="p-4 sm:p-5">Monthly Price</th>
                <th class="p-4 sm:p-5 text-primary">What Claude Does</th>
                <th class="p-4 sm:p-5">Human Backup Support</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-border">
              <tr class="hover:bg-foreground/5 transition-colors">
                <td class="p-4 sm:p-5 font-bold text-foreground">Watch</td>
                <td class="p-4 sm:p-5 text-muted-foreground">$4.99 / server</td>
                <td class="p-4 sm:p-5 text-muted-foreground/80">Monitors metrics every 30 minutes. Pings you when issues crop up.</td>
                <td class="p-4 sm:p-5 text-muted-foreground/80">None — you fix it yourself</td>
              </tr>
              <tr class="hover:bg-foreground/5 transition-colors bg-primary/5">
                <td class="p-4 sm:p-5 font-bold text-primary">Manage</td>
                <td class="p-4 sm:p-5 text-foreground font-semibold">$14.99 / server</td>
                <td class="p-4 sm:p-5 text-primary/90">Monitors every 15 minutes. Intervene, diagnoses, and auto-resolves outages.</td>
                <td class="p-4 sm:p-5 text-primary font-medium">None — Claude auto-resolves it</td>
              </tr>
              <tr class="hover:bg-foreground/5 transition-colors">
                <td class="p-4 sm:p-5 font-bold text-foreground">Manage+</td>
                <td class="p-4 sm:p-5 text-muted-foreground">$19.99 / server</td>
                <td class="p-4 sm:p-5 text-muted-foreground/80">Monitors every 15 minutes. Resolves issues, reboots host.</td>
                <td class="p-4 sm:p-5 text-brand-secondary font-semibold">Yes — escalates to human standby techs if Claude fails</td>
              </tr>
            </tbody>
          </table>
        </div>

        <p class="text-xs text-muted-foreground/80 italic mt-2 text-center">
          You decide what Claude is authorized to do. Granular checkboxes per server: auto-restart, auto-reboot, auto-patch, auto-apply proven fixes. Off by default. Audit logs of every execution.
        </p>
      </div>

      <!-- Proven Fix Library & Bring Your Own AI -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-12 w-full mt-24 pt-12 border-t border-border">
        <div class="space-y-4">
          <h4 class="text-lg font-semibold text-foreground">The proven fix library</h4>
          <p class="text-muted-foreground leading-relaxed text-sm sm:text-base">
            Every problem Claude solves becomes a known fix. The next time the same signature appears — on your server, or anyone else's — Claude applies the fix in seconds.
          </p>
          <blockquote class="border-l-4 border-primary bg-primary/5 p-4 rounded-r-lg mt-2">
            <p class="text-sm font-semibold text-foreground italic">
              "The longer ColoAgents runs, the better it is at running your server."
            </p>
          </blockquote>
          <p class="text-xs text-muted-foreground/60 pt-1">
            We store problem signatures and abstract solutions. We never store or inspect your personal data.
          </p>
        </div>

        <div class="space-y-4">
          <h4 class="text-lg font-semibold text-foreground">Bring Your Own AI</h4>
          <p class="text-muted-foreground leading-relaxed text-sm sm:text-base">
            Already have a Claude Max subscription? ChatGPT Plus? Cursor Pro? You don't need to pay us for AI tokens.
          </p>
          <p class="text-muted-foreground leading-relaxed text-sm sm:text-base">
            The <strong class="text-foreground">OOB Management LXC</strong> at $9.99/month gives you a dedicated Linux container inside our datacenter — your own AI-ready management box. Pre-installed MCP bridge for Claude Code, Claude Desktop, Cursor, or any MCP-compatible tool.
          </p>
          <p class="text-xs text-muted-foreground/60 italic">
            Your AI. Your tokens. Our secure infrastructure.
          </p>
        </div>
      </div>

      <!-- ROI and Math -->
      <div class="w-full mt-24 space-y-6 pt-12 border-t border-border">
        <div class="text-center">
          <h3 class="text-xl sm:text-2xl font-medium text-foreground">The math is hard to argue with</h3>
          <p class="text-muted-foreground text-sm mt-1">Comparing hosting, security, and staffing costs side-by-side</p>
        </div>

        <div class="overflow-x-auto rounded-xl border border-border bg-card/60 backdrop-blur-sm">
          <table class="w-full min-w-[500px] border-collapse text-left text-sm text-muted-foreground">
            <thead>
              <tr class="border-b border-border bg-muted/80 font-semibold text-foreground">
                <th class="p-4 sm:p-5">Cost Item</th>
                <th class="p-4 sm:p-5 text-muted-foreground/85">Traditional Datacenter</th>
                <th class="p-4 sm:p-5 text-primary">ColoAgents Approach</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-border">
              <tr class="hover:bg-foreground/5 transition-colors">
                <td class="p-4 sm:p-5 font-medium text-foreground">Colocation Rackspace</td>
                <td class="p-4 sm:p-5">$200 – $500 / mo</td>
                <td class="p-4 sm:p-5 font-semibold text-foreground">From $40 / mo</td>
              </tr>
              <tr class="hover:bg-foreground/5 transition-colors">
                <td class="p-4 sm:p-5 font-medium text-foreground">Threat Security / WAF</td>
                <td class="p-4 sm:p-5">$300 – $2,000 / mo</td>
                <td class="p-4 sm:p-5 font-semibold text-foreground">$4.99 per IP</td>
              </tr>
              <tr class="hover:bg-foreground/5 transition-colors">
                <td class="p-4 sm:p-5 font-medium text-foreground">24/7 Sysadmin Staff</td>
                <td class="p-4 sm:p-5">$60k – $120k / year</td>
                <td class="p-4 sm:p-5 font-semibold text-primary">$14.99 per server</td>
              </tr>
              <tr class="hover:bg-foreground/5 transition-colors">
                <td class="p-4 sm:p-5 font-medium text-foreground">Emergency Response</td>
                <td class="p-4 sm:p-5">Hope someone answers call</td>
                <td class="p-4 sm:p-5 font-semibold text-brand-secondary font-bold">AI responds in seconds</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="mt-8 flex flex-col md:flex-row justify-between items-center bg-card border border-border p-6 rounded-xl gap-4">
          <div class="text-left">
            <p class="text-sm font-semibold text-foreground">A small business with one server, five IPs, and Manage tier:</p>
            <p class="text-xs text-muted-foreground mt-1">That's less than most businesses pay for colocation alone with zero protection and support.</p>
          </div>
          <div class="text-right">
            <span class="text-3xl font-extrabold text-brand-secondary">~$80</span>
            <span class="text-sm text-muted-foreground"> / month</span>
          </div>
        </div>
      </div>

      <!-- Section 3 Pricing CTA -->
      <div class="w-full flex flex-col sm:flex-row items-center justify-center gap-4 mt-16">
        <NuxtLink to="/order" class="buttonLink px-8 py-3 w-full sm:w-auto text-center justify-center">
          Start Free Tour
        </NuxtLink>
        <NuxtLink to="/pricing" class="inline-flex items-center justify-center px-6 py-2.5 rounded-full border border-border hover:border-foreground/20 text-muted-foreground hover:text-foreground transition-all text-sm font-medium w-full sm:w-auto">
          See Full Pricing
        </NuxtLink>
      </div>
    </PublicBounded>

    <!-- SECTION 4 — THE CLOSE -->
    <PublicBounded class="min-h-[100svh] flex flex-col items-center justify-center bg-gradient-to-b from-background to-card text-center overflow-hidden">
      <!-- Ambient glows -->
      <div class="absolute top-1/2 left-1/2 -translate-x-[50%] -translate-y-1/2 w-96 h-96 bg-primary/5 rounded-full blur-[140px]" />

      <div class="max-w-3xl space-y-12 z-10">
        <!-- Big pull-quotes typography style (Apple-like) -->
        <div class="space-y-6">
          <p class="text-3xl sm:text-4xl md:text-5xl font-medium tracking-tight text-foreground/90">
            You can't make money when your server is under attack.
          </p>
          <p class="text-3xl sm:text-4xl md:text-5xl font-medium tracking-tight text-foreground/90">
            You can't make money when your server is down.
          </p>
          <p class="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-foreground pt-4">
            ColoAgents removes both worries.
          </p>
        </div>

        <div class="space-y-6">
          <p class="text-lg text-primary font-semibold tracking-wide uppercase">
            Bring your server. We clean your internet. We watch it 24/7.
          </p>
          <div class="pt-4 flex justify-center">
            <NuxtLink to="/order" class="buttonLink text-base px-10 py-3.5 bg-gradient-to-r from-primary/10 to-brand-secondary/10 hover:border-brand-secondary/50">
              Get Started — $4.99/month
            </NuxtLink>
          </div>
        </div>
      </div>
    </PublicBounded>
  </div>
</template>

<style scoped>
.hero__heading {
  animation: scale-up 1.2s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

.animate-fade-in {
  animation: fade-in 1.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

@keyframes scale-up {
  from {
    transform: scale(0.95);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}

@keyframes fade-in {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
