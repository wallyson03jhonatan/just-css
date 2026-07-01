import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'
import { defineVitestProject } from '@nuxt/test-utils/config'

export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: 'unit',
          include: ['test/unit/*.{test,spec}.ts'],
          environment: 'node',
        },
      },
      await defineVitestProject({
        test: {
          name: 'nuxt',
          include: ['test/nuxt/*.{test,spec}.ts'],
          environment: 'nuxt',
          environmentOptions: {
            nuxt: {
              rootDir: fileURLToPath(new URL('.', import.meta.url)),
              domEnvironment: 'happy-dom',
            },
          },
        },
      }),
      {
        test: {
          name: 'e2e',
          include: ['test/e2e/*.{test,spec}.ts'],
          environment: 'node',
        },
      },
    ],
    coverage: {
      // Sob demanda: rode `npm run test:coverage` (a flag --coverage liga).
      // Sem `enabled: true` para não onerar `npm test` / `test:e2e`.
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      include: ['app/**/*.{vue,ts}'],
      exclude: ['.nuxt/**', '.output/**', 'app/**/*.d.ts', 'app/mock/**'],
      // thresholds: { lines: 80, functions: 80 }, // reativar quando houver testes cobrindo app/**
    },
  },
})
