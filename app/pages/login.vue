<script setup lang="ts">
import { shallowRef } from 'vue'
import { useAuth } from '~/composables/useAuth'

definePageMeta({ middleware: 'guest' })

const { login } = useAuth()
const route = useRoute()
const router = useRouter()

const email = shallowRef('')
const password = shallowRef('')
const kind = shallowRef<'customer' | 'admin'>('customer')
const loading = shallowRef(false)
const error = shallowRef('')

async function submit() {
  error.value = ''
  loading.value = true
  try {
    await login({ email: email.value, password: password.value, kind: kind.value })
    const redirect = (route.query.redirect as string) || (kind.value === 'admin' ? '/admin' : '/dashboard')
    router.push(redirect)
  } catch (e: any) {
    error.value = e?.data?.detail || e?.message || 'Login failed'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-background text-foreground p-4">
    <form class="w-full max-w-sm space-y-4" @submit.prevent="submit">
      <h1 class="text-3xl font-extrabold tracking-tight">Sign in</h1>

      <div class="flex gap-2">
        <button
          type="button"
          :class="kind === 'customer' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'"
          class="flex-1 px-3 py-2 rounded text-sm"
          @click="kind = 'customer'"
        >Customer</button>
        <button
          type="button"
          :class="kind === 'admin' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'"
          class="flex-1 px-3 py-2 rounded text-sm"
          @click="kind = 'admin'"
        >Staff</button>
      </div>

      <input
        v-model="email"
        type="email"
        required
        placeholder="Email"
        class="w-full px-3 py-2 border rounded bg-background"
      />
      <input
        v-model="password"
        type="password"
        required
        placeholder="Password"
        class="w-full px-3 py-2 border rounded bg-background"
      />

      <p v-if="error" class="text-sm text-red-600">{{ error }}</p>

      <button
        type="submit"
        :disabled="loading"
        class="w-full px-4 py-2 bg-primary text-primary-foreground rounded font-medium disabled:opacity-50"
      >
        {{ loading ? 'Signing in...' : 'Sign in' }}
      </button>

      <p class="text-sm text-muted-foreground text-center">
        No account? <NuxtLink to="/signup" class="text-primary underline">Sign up</NuxtLink>
      </p>
    </form>
  </div>
</template>
