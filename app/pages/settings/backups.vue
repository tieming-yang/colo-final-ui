<script setup lang="ts">
definePageMeta({ layout: 'v1-settings' })

// TODO Phase 2.x: backend needs modules/admin/backups/ with /api/admin/backups list + run history
// No backend exists yet — backup_runs table, backup model, and routes still on the roadmap.
</script>

<template>
  <div class="space-y-6">
    <UCard class="border border-default bg-elevated/80 shadow-sm">
      <template #header>
        <div>
          <p class="text-lg font-semibold text-highlighted">
            Backups
          </p>
          <p class="mt-1 text-sm text-muted">
            Snapshot management dashboard.
          </p>
        </div>
      </template>

      <div class="flex flex-col items-start gap-4 py-4">
        <UBadge color="neutral" variant="soft">Not yet wired</UBadge>
        <p class="max-w-2xl text-sm leading-6 text-muted">
          <strong class="text-highlighted">Backups dashboard not yet wired.</strong>
          The backup management module is on the roadmap. When backend ships
          <code class="font-mono text-xs">/api/admin/backups</code>, this page will surface backup runs,
          sizes, success/failure, and restore points.
        </p>
      </div>
    </UCard>

    <!-- TODO Phase 2.x: backend needs modules/admin/backups/ with /api/admin/backups list + run history -->
  </div>
</template>
