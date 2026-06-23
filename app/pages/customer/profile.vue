<script setup lang="ts">
definePageMeta({ layout: 'v1-customer' })
import { ref } from 'vue'
import { useAuthStore } from '~/stores/auth'
import { useApiFetch } from '~/composables/useApiFetch'

const { apiFetch } = useApiFetch()

const ws = useCustomerWorkspace()
await ws.load()
const { account } = ws

const auth = useAuthStore()
const { logout, restoreFromCookie } = useAuth()

// PATCH /api/me/profile only accepts { name, phone }. company is read-only
// from the customer record (not editable via this endpoint yet).
const nameInput = ref<string>(account.value?.name ?? '')
const saving = ref(false)
const saveError = ref<string | null>(null)
const saveSuccess = ref(false)

async function save() {
  saving.value = true
  saveError.value = null
  saveSuccess.value = false
  try {
    await apiFetch('/api/me/profile', {
      method: 'PATCH',
      body: { name: nameInput.value },
    })
    // Refresh auth store from /api/auth/me so the sidebar/nav re-render.
    await restoreFromCookie()
    saveSuccess.value = true
  } catch (err: unknown) {
    saveError.value = (err as { data?: { detail?: string }; message?: string })?.data?.detail
      ?? (err as { message?: string })?.message
      ?? 'Save failed'
  } finally {
    saving.value = false
  }
}

async function signOut() {
  await logout()
  await navigateTo(versionPath('/login'))
}
</script>

<template>
  <div class="space-y-6">
    <UCard>
      <template #header>
        <div class="flex flex-wrap items-center justify-between gap-3">
          <p class="text-lg font-semibold text-highlighted">
            Account profile
          </p>

          <UButton
            color="neutral"
            icon="i-lucide-log-out"
            label="Sign out"
            size="sm"
            variant="soft"
            @click="signOut"
          />
        </div>
      </template>

      <div class="grid gap-4 sm:grid-cols-2">
        <div class="rounded-2xl border border-default bg-muted/35 p-4">
          <p class="text-xs uppercase tracking-[0.2em] text-muted">
            Email
          </p>
          <p class="mt-2 text-sm font-semibold text-highlighted">
            {{ account?.email ?? '—' }}
          </p>
        </div>
        <div class="rounded-2xl border border-default bg-muted/35 p-4">
          <p class="text-xs uppercase tracking-[0.2em] text-muted">
            Company
          </p>
          <p class="mt-2 text-sm font-semibold text-highlighted">
            {{ account?.company ?? '—' }}
          </p>
        </div>
        <div class="rounded-2xl border border-default bg-muted/35 p-4">
          <p class="text-xs uppercase tracking-[0.2em] text-muted">
            Customer ID
          </p>
          <p class="mt-2 text-sm font-semibold text-highlighted">
            {{ account?.id ?? '—' }}
          </p>
        </div>
      </div>

      <!-- Editable name field — PATCH /api/me/profile -->
      <div class="mt-6 rounded-2xl border border-default p-4">
        <label
          class="block text-xs uppercase tracking-[0.2em] text-muted"
          for="profile-name-input"
        >
          Display name
        </label>
        <input
          id="profile-name-input"
          v-model="nameInput"
          class="mt-2 h-11 w-full rounded-xl border border-default bg-default/90 px-4 text-sm text-default outline-none transition focus:border-primary/40"
          placeholder="Display name"
          type="text"
        >

        <div class="mt-3 flex flex-wrap items-center gap-3">
          <UButton
            color="primary"
            icon="i-lucide-save"
            label="Save"
            :loading="saving"
            :disabled="saving"
            size="sm"
            @click="save"
          />
          <span
            v-if="saveSuccess"
            class="text-xs text-primary"
          >
            Saved
          </span>
          <span
            v-if="saveError"
            class="text-xs text-error"
          >
            {{ saveError }}
          </span>
        </div>

        <!-- TODO Phase 2.x: wire phone input + company-edit + status / timezone / facility
             when GET /api/me/settings is exposed and PATCH /api/me/profile gains those fields. -->
      </div>
    </UCard>

    <!-- TODO Phase 2.x: surface contacts (primary/billing/security) + members + AI integration prefs
         once GET /api/me/contacts and /api/me/team and /api/me/ai-integration ship. The mock
         workspace.contacts / workspace.members / workspace.aiIntegration shapes are all that
         the previous prototype rendered; none of them are backed yet. -->
  </div>
</template>
