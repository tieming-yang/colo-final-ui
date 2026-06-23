import tailwindcss from "@tailwindcss/vite";
// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: [
    "@nuxt/eslint",
    "@nuxt/ui",
    "@nuxt/image",
    "@nuxt/test-utils",
    "@nuxtjs/color-mode",
    "motion-v/nuxt",
    "@vueuse/nuxt",
    "@nuxt/icon",
    "@nuxt/fonts",
    "@pinia/nuxt",
  ],

  runtimeConfig: {
    public: {
      // Empty = same origin — Caddy proxies /api/* to the FastAPI backend.
      // Override per-environment via NUXT_PUBLIC_API_BASE if needed.
      apiBase: "",
    },
  },

  app: {
    baseURL: "/",
  },

  devtools: {
    enabled: true,
  },

  ssr: false,

  nitro: {
    prerender: {
      autoSubfolderIndex: false,
    },
  },

  hooks: {
    "prerender:routes"({ routes }) {
      routes.clear(); // Do not generate any routes (except the defaults)
    },
  },

  css: ["~/assets/css/tailwind.css", "~/assets/css/main.css"],

  eslint: {
    checker: false,
  },

  vite: {
    resolve: {
      dedupe: [
        "vue",
        "@vue/runtime-core",
        "@vue/runtime-dom",
        "@vue/reactivity",
        "@vue/shared",
        "@vue/server-renderer",
      ],
    },

    plugins: [tailwindcss()]
  },

  routeRules: {
    "/v0": { prerender: true },
  },

  compatibilityDate: "2025-01-15",

  imports: {
    imports: [{
      from: "tailwind-variants",
      name: "tv",
    }, {
      from: "tailwind-variants",
      name: "VariantProps",
      type: true,
    }],
  },

  colorMode: {
    storageKey: "colo-agent-flow-color-mode",
    classSuffix: "",
  },

  icon: {
    clientBundle: {
      scan: true,
      sizeLimitKb: 0,
    },

    mode: "svg",
    class: "shrink-0",
    fetchTimeout: 2000,
    serverBundle: "local",
  },
});
