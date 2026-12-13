import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

const library = fileURLToPath(
  new URL('../../packages/vue-js-modal/src/index.js', import.meta.url)
)

export default defineConfig({
  plugins: [vue()],
  resolve: {
    // Run against the library source so edits show up immediately.
    alias: { 'vue-js-modal': library }
  },
  define: {
    __VERSION__: JSON.stringify('dev')
  }
})
