import js from '@eslint/js'
import vue from 'eslint-plugin-vue'
import prettier from 'eslint-plugin-prettier/recommended'
import globals from 'globals'

/**
 * Shared flat config. `vue: false` for plain JS packages.
 */
export default ({ vue: withVue = true } = {}) => [
  {
    ignores: [
      'dist/**',
      'coverage/**',
      '.vitepress/cache/**',
      '.vitepress/dist/**'
    ]
  },
  js.configs.recommended,
  ...(withVue ? vue.configs['flat/recommended'] : []),
  prettier,
  {
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: { ...globals.browser, ...globals.node }
    },
    rules: {
      'no-console': 'off'
    }
  },
  {
    files: ['**/*.test.js', '**/__tests__/**'],
    languageOptions: { globals: globals.vitest },
    rules: { 'vue/one-component-per-file': 'off' }
  }
]
