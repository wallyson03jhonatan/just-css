// @ts-check
import stylistic from '@stylistic/eslint-plugin'
import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt(
  {
    plugins: { '@stylistic': stylistic },
    rules: {
      'no-console': ['warn', { allow: ['warn', 'error', 'info'] }],
      '@stylistic/max-len': ['warn', { code: 120, tabWidth: 2, ignoreUrls: true, ignoreStrings: true, ignoreTemplateLiterals: true }],
      'no-duplicate-imports': 'error',
      'eqeqeq': ['warn', 'always', { null: 'ignore' }],
      'spaced-comment': ['error', 'always'],
      'no-inline-comments': 'error',
      'no-warning-comments': ['warn', { terms: ['todo', 'fixme'], location: 'start' }],
      'multiline-comment-style': ['error', 'bare-block'],
    },

  },

  {
    files: ['**/*.ts', '**/*.vue'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-unused-expressions': 'warn',
      '@typescript-eslint/ban-ts-comment': 'off',
      '@typescript-eslint/no-non-null-assertion': 'off',
      '@typescript-eslint/no-empty-function': 'off',
      '@typescript-eslint/no-inferrable-types': 'off',
      '@typescript-eslint/explicit-function-return-type': 'off',
      '@typescript-eslint/explicit-module-boundary-types': 'off',
      '@typescript-eslint/consistent-type-imports': 'off',
    },
  },

  {
    files: ['**/*.vue'],
    rules: {
      // 'vue/multi-word-component-names': 'warn',
      'vue/no-unused-vars': 'warn',
      'vue/no-v-html': 'warn',
      'vue/require-v-for-key': 'error',
      'vue/no-use-v-if-with-v-for': 'error',
      'vue/component-api-style': ['warn', ['script-setup', 'composition']],
      'vue/max-attributes-per-line': [
        'warn',
        { singleline: 3, multiline: { max: 1 } },
      ],
    },
  },

  {
    files: ['**/*.d.ts', '**/node_modules/**', '**/dist/**', '**/public/**'],
    rules: {},
  },
)
