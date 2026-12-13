import js from '@eslint/js'
import vue from 'eslint-plugin-vue'
import prettier from 'eslint-plugin-prettier/recommended'
import globals from 'globals'

/**
 * Shared flat config. `vue` picks the eslint-plugin-vue preset:
 * 'vue2' (default), 'vue3' or false for plain JS packages.
 */
export default ({ vue: vueVersion = 'vue2' } = {}) => [
  {
    ignores: [
      'dist/**',
      'coverage/**',
      '.vitepress/cache/**',
      '.vitepress/dist/**'
    ]
  },
  js.configs.recommended,
  ...(vueVersion === 'vue2' ? vue.configs['flat/vue2-essential'] : []),
  ...(vueVersion === 'vue3' ? vue.configs['flat/essential'] : []),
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
    languageOptions: { globals: globals.vitest }
  }
]
