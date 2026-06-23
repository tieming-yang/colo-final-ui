<script setup lang="ts">
import { shallowRef } from 'vue'
import { useAuth } from '~/composables/useAuth'

definePageMeta({ middleware: 'guest' })

const { signup } = useAuth()
const router = useRouter()

const name = shallowRef('')
const email = shallowRef('')
const password = shallowRef('')
const loading = shallowRef(false)
const error = shallowRef('')

async function submit() {
  error.value = ''
  loading.value = true
  try {
    await signup({ name: name.value, email: email.value, password: password.value })
    router.push('/dashboard')
  } catch (e: any) {
    error.value = e?.data?.detail || e?.message || 'Signup failed'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-background text-foreground p-4">
    <form class="w-full max-w-sm space-y-4" @submit.prevent="submit">
      <h1 class="text-3xl font-extrabold tracking-tight">Create account</h1>

      <input
        v-model="name"
        type="text"
        required
        placeholder="Your name"
        class="w-full px-3 py-2 border rounded bg-background"
      />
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
        minlength="8"
        placeholder="Password (min 8 chars)"
        class="w-full px-3 py-2 border rounded bg-background"
      />

      <p v-if="error" class="text-sm text-red-600">{{ error }}</p>

      <button
        type="submit"
        :disabled="loading"
        class="w-full px-4 py-2 bg-primary text-primary-foreground rounded font-medium disabled:opacity-50"
      >
        {{ loading ? 'Creating...' : 'Create account' }}
      </button>

      <p class="text-sm text-muted-foreground text-center">
        Already have one? <NuxtLink to="/login" class="text-primary underline">Sign in</NuxtLink>
      </p>
    </form>
  </div>
</template>
