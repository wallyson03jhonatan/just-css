// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  modules: [
    '@nuxt/image',
    '@nuxt/icon',
    '@nuxt/fonts',
    '@nuxt/test-utils',
    '@vueuse/nuxt',
    '@pinia/nuxt',
    '@nuxtjs/i18n',
    '@nuxtjs/seo'
  ],

  css: ['~/assets/css/main.css'],

  // @nuxt/kit only includes `test/nuxt/**/*` in the generated tsconfig; our
  // integration tests live in test/integration and need the auto-import types.
  // The merge goes through defu (which concatenates arrays), so this adds to the
  // default include rather than replacing it.
  typescript: {
    tsConfig: { include: ['../test/integration/**/*'] }
  },

  site: {
    url: 'https://just-css.dev',
    name: 'Just CSS',
    description: 'De uma cor a um design system completo — sem JavaScript.',
    defaultLocale: 'pt'
  },

  // OG image rendering needs a native renderer (@takumi-rs/core).
  ogImage: { enabled: false },

  i18n: {
    defaultLocale: 'pt',
    strategy: 'prefix_except_default',
    locales: [
      { code: 'pt', language: 'pt-BR', name: 'Português', file: 'pt.json' },
      { code: 'en', language: 'en-US', name: 'English', file: 'en.json' }
    ]
  },

  fonts: {
    families: [
      { name: 'Bricolage Grotesque', provider: 'google' },
      { name: 'Plus Jakarta Sans', provider: 'google' },
      { name: 'Space Mono', provider: 'google' }
    ]
  },

  app: {
    head: {
      htmlAttrs: { 'data-theme': 'light' }
    }
  },

  // Pre-bundles deps that Vite only discovers at runtime (seo + devtools),
  // avoiding the dev-time "discovered new dependencies at runtime" reload.
  vite: {
    optimizeDeps: {
      include: [
        '@unhead/schema-org/vue',
        '@vue/devtools-core',
        '@vue/devtools-kit',
        'culori', 
      ]
    }
  }
})
