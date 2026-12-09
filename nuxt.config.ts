export default defineNuxtConfig({
  modules: [
    '@nuxt/image',
    '@nuxt/icon',
    '@nuxt/fonts',
    '@nuxt/test-utils',
    '@vueuse/nuxt',
    '@pinia/nuxt',
    '@nuxtjs/i18n',
    '@nuxtjs/seo',
    '@nuxt/eslint',
  ],
  devtools: { enabled: true },

  app: {
    head: {
      link: [
        { rel: 'icon', href: '/favicon.ico', sizes: '32x32' },
        { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
      ],
    },
  },

  css: ['~/assets/css/main.css'],

  site: {
    url: 'https://just-css.dev',
    name: 'Just CSS',
    description: 'De uma cor a um design system completo — sem JavaScript.',
    defaultLocale: 'pt',
  },
  compatibilityDate: '2025-07-15',

  vite: {
    optimizeDeps: {
      include: ['@unhead/schema-org/vue', 'culori'],
    },
  },

  typescript: {
    tsConfig: { include: ['../test/integration/**/*'] },
    strict: true,
  },

  fonts: {
    families: [
      { name: 'Bricolage Grotesque', provider: 'google', weights: [400, 600, 700, 800] },
      { name: 'Plus Jakarta Sans', provider: 'google', weights: [400, 600, 700, 800] },
      { name: 'Space Mono', provider: 'google', weights: [400, 700] },
    ],
  },

  i18n: {
    defaultLocale: 'pt',
    strategy: 'prefix_except_default',
    locales: [
      { code: 'pt', language: 'pt-BR', name: 'Português', file: 'pt.json' },
      { code: 'en', language: 'en-US', name: 'English', file: 'en.json' },
    ],
  },

  ogImage: { enabled: false },
  skewProtection: false,
  aiReady: false,
})
