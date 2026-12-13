import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue2'

const library = fileURLToPath(
  new URL('../../packages/vue-js-modal/src/index.js', import.meta.url)
)

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      // Run against the library source so edits show up immediately.
      'vue-js-modal': library,
      // The examples compile `template:` strings at runtime.
      vue: 'vue/dist/vue.esm.js'
    }
  },
  define: {
    __VERSION__: JSON.stringify('dev')
  }
})
