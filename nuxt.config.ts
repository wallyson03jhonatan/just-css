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

  site: {
    url: 'https://just-css.dev',
    name: 'Just CSS',
    description: 'De uma cor a um design system completo — sem JavaScript.',
    defaultLocale: 'pt'
  },

  // OG image rendering precisa de um renderer nativo (@takumi-rs/core).
  // Fora do escopo do Sprint 0 — reativar quando definirmos o template de OG.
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

  // Pré-empacota deps que o Vite só descobre em runtime (seo + devtools),
  // evitando o reload de dev "discovered new dependencies at runtime".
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
