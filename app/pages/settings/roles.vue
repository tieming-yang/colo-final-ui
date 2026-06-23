<script setup lang="ts">
definePageMeta({ layout: 'v1-settings' })

// TODO Phase 2.x: backend needs modules/admin/roles/ with /api/admin/roles list + PATCH for role assignment
// staff_users.role exists (technician/manager/owner) but no UI-driven role management endpoint yet.
</script>

<template>
  <div class="space-y-6">
    <UCard class="border border-default bg-elevated/80 shadow-sm">
      <template #header>
        <div>
          <p class="text-lg font-semibold text-highlighted">
            Roles
          </p>
          <p class="mt-1 text-sm text-muted">
            Staff role assignment.
          </p>
        </div>
      </template>

      <div class="flex flex-col items-start gap-4 py-4">
        <UBadge color="neutral" variant="soft">Not yet wired</UBadge>
        <p class="max-w-2xl text-sm leading-6 text-muted">
          <strong class="text-highlighted">Role management not yet wired.</strong>
          Backend stores <code class="font-mono text-xs">staff_users.role</code>
          (technician / manager / owner) but has no UI for assigning roles. When
          <code class="font-mono text-xs">/api/admin/roles</code> ships, this page will list staff and
          allow role changes.
        </p>
      </div>
    </UCard>

    <!-- TODO Phase 2.x: backend needs modules/admin/roles/ with /api/admin/roles list + PATCH for role assignment -->
  </div>
</template>
