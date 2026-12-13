import js from '@eslint/js'
import vue from 'eslint-plugin-vue'
import prettier from 'eslint-plugin-prettier/recommended'
import globals from 'globals'

export default [
  { ignores: ['dist/**', 'demo/**', 'examples/**', 'docs/**', 'types/**'] },
  js.configs.recommended,
  ...vue.configs['flat/vue2-essential'],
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
    files: ['src/**/*.test.js', 'src/__tests__/**'],
    languageOptions: { globals: globals.vitest }
  }
]
