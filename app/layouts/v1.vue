<script setup lang="ts">
import { ref, computed } from 'vue'

const route = useRoute()
const isMobileMenuOpen = ref(false)
const isRoot = computed(() => route.path === '/')

const navLinks = [
  { name: 'Features', href: '#features' },
  { name: 'Pricing', href: '#pricing' },
  { name: 'Order', href: '/order' }
]
</script>

<template>
  <div class="min-h-screen bg-background text-foreground flex flex-col font-sans relative overflow-x-hidden selection:bg-primary/30 selection:text-foreground">
    <!-- Noise overlay -->
    <div class="absolute inset-0 pointer-events-none opacity-[0.02] bg-repeat bg-[url('/assets/noise-texture.svg')] z-50"></div>

    <!-- Sticky premium header -->
    <header v-if="isRoot" class="sticky top-0 z-40 w-full border-b border-border bg-background/80 backdrop-blur-md">
      <div class="mx-auto flex max-w-6xl items-center justify-between p-4 md:px-6">
        <!-- Logo -->
        <NuxtLink to="/" class="flex items-center gap-2 z-50 focus:outline-none">
          <AppLogo class="h-11 w-auto filter brightness-0 invert opacity-90" />
        </NuxtLink>

        <!-- Desktop Navigation -->
        <nav class="hidden md:flex items-center gap-8 text-sm font-medium">
          <template v-for="link in navLinks" :key="link.name">
            <a v-if="link.href.startsWith('#')" :href="link.href" class="text-muted-foreground hover:text-foreground transition-colors duration-200">
              {{ link.name }}
            </a>
            <NuxtLink v-else :to="link.href" class="text-muted-foreground hover:text-foreground transition-colors duration-200">
              {{ link.name }}
            </NuxtLink>
          </template>
        </nav>

        <!-- Desktop CTA -->
        <div class="hidden md:flex items-center gap-4">
          <NuxtLink to="/login" class="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            Sign In
          </NuxtLink>
          <NuxtLink to="/order" class="buttonLink">
            Get Started
          </NuxtLink>
        </div>

        <!-- Mobile menu button -->
        <button
          type="button"
          class="block md:hidden p-2 text-2xl text-muted-foreground hover:text-foreground focus:outline-none z-50"
          :aria-expanded="isMobileMenuOpen"
          @click="isMobileMenuOpen = !isMobileMenuOpen"
        >
          <Icon :name="isMobileMenuOpen ? 'lucide:x' : 'lucide:menu'" />
        </button>
      </div>

      <!-- Mobile navigation panel -->
      <div
        class="fixed inset-0 z-30 flex flex-col justify-center items-center bg-background transition-transform duration-300 ease-in-out md:hidden"
        :class="isMobileMenuOpen ? 'translate-x-0' : 'translate-x-full'"
      >
        <nav class="flex flex-col items-center gap-8 text-2xl font-medium">
          <template v-for="link in navLinks" :key="link.name">
            <a
              v-if="link.href.startsWith('#')"
              :href="link.href"
              class="text-muted-foreground hover:text-foreground transition-colors"
              @click="isMobileMenuOpen = false"
            >
              {{ link.name }}
            </a>
            <NuxtLink
              v-else
              :to="link.href"
              class="text-muted-foreground hover:text-foreground transition-colors"
              @click="isMobileMenuOpen = false"
            >
              {{ link.name }}
            </NuxtLink>
          </template>
          <NuxtLink
            to="/login"
            class="text-muted-foreground hover:text-foreground transition-colors mt-4"
            @click="isMobileMenuOpen = false"
          >
            Sign In
          </NuxtLink>
          <NuxtLink
            to="/order"
            class="buttonLink text-lg mt-4"
            @click="isMobileMenuOpen = false"
          >
            Get Started
          </NuxtLink>
        </nav>
      </div>
    </header>

    <!-- Main Content Area -->
    <main class="flex-1 w-full">
      <slot />
    </main>

    <!-- Premium Footer -->
    <footer v-if="isRoot" class="border-t border-border bg-card py-12">
      <div class="mx-auto max-w-6xl px-4 md:px-6 flex flex-col items-center justify-between gap-6 md:flex-row">
        <div class="flex flex-col items-center md:items-start gap-2">
          <AppLogo class="h-8 w-auto filter brightness-0 invert opacity-90" />
          <p class="text-xs text-muted-foreground mt-2">
            © 2026 ColoAgents. All rights reserved.
          </p>
        </div>
        <ul class="flex flex-wrap justify-center gap-8 text-sm text-muted-foreground">
          <li v-for="link in navLinks" :key="link.name">
            <a v-if="link.href.startsWith('#')" :href="link.href" class="hover:text-foreground transition-colors">
              {{ link.name }}
            </a>
            <NuxtLink v-else :to="link.href" class="hover:text-foreground transition-colors">
              {{ link.name }}
            </NuxtLink>
          </li>
          <li>
            <NuxtLink to="/login" class="hover:text-foreground transition-colors">
              Sign In
            </NuxtLink>
          </li>
        </ul>
      </div>
    </footer>
  </div>
</template>

