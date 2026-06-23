<script setup lang="ts">
definePageMeta({ layout: 'v1-admin' })

// No admin-wide audit endpoint exists yet. Backend has admin_audit_log
// rows but only customer/audit/api/routes.py exposes them (per-server +
// per-customer "me" timeline). Until /api/admin/audit lands, this page
// renders an empty state and points operators at the per-customer audit
// surface on customer detail pages.
//
// TODO Phase 2.x: backend needs /api/admin/audit endpoint listing all
// customer + ops actions across the platform (joins admin_audit_log +
// consent_changes + customer_stop_events). Until then we only have
// /api/customer/audit/me (per-customer) and /api/customer/audit/server/{id}
// (per-server), neither of which is broad enough for a global audit page.
</script>

<template>
  <div class="space-y-6">
    <UCard class="border border-default bg-elevated/80 shadow-sm">
      <div class="flex items-center justify-between gap-3">
        <div>
          <p class="text-lg font-semibold text-highlighted">
            Audit history
          </p>
          <p class="mt-1 text-sm text-muted">
            Customer-visible events and internal platform actions share one traceable history.
          </p>
        </div>
      </div>
    </UCard>

    <UCard class="border border-default bg-elevated/80 shadow-sm">
      <div class="flex flex-col items-start gap-3 px-2 py-6 text-sm leading-6 text-muted sm:px-4">
        <p>
          A platform-wide audit feed is not wired yet. The backend writes
          <code class="rounded bg-default/60 px-1 py-0.5 text-xs">admin_audit_log</code>
          rows for every customer and ops action, but no broad listing endpoint
          exists today.
        </p>
        <p>
          For now, per-customer audit history is available on each
          <NuxtLink
            class="text-primary underline"
            :to="versionPath('/admin/customers')"
          >customer detail page</NuxtLink>.
        </p>
      </div>
    </UCard>
  </div>
</template>
