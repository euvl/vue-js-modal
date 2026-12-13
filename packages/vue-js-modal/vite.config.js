import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue2'

const { version } = JSON.parse(readFileSync('./package.json', 'utf8'))

/**
 * Library build.
 *
 * Emits the same files that 2.x has always shipped, so documented deep
 * imports keep working:
 *
 *   dist/index.mjs        ESM, CSS injected at runtime      (package "module")
 *   dist/index.js         UMD, CSS injected at runtime      (package "main")
 *   dist/index.nocss.js   UMD, no CSS (use dist/styles.css)
 *   dist/ssr.index.js     same as index.js   (injection is a no-op without `document`)
 *   dist/ssr.nocss.js     same as index.nocss.js
 *   dist/styles.css
 *
 * The CSS injector is appended after the bundle (not prepended) so line
 * numbers, and therefore stack traces, are unchanged.
 */
const injectCss = css =>
  '\n;(function(){' +
  "if(typeof document==='undefined')return;" +
  "var s=document.createElement('style');" +
  "s.setAttribute('data-vue-js-modal','');" +
  `s.textContent=${JSON.stringify(css)};` +
  'document.head.appendChild(s)' +
  '})();\n'

const legacyOutputs = () => ({
  name: 'vue-js-modal:legacy-outputs',
  apply: 'build',
  enforce: 'post',
  generateBundle(options, bundle) {
    const css = bundle['styles.css']?.source

    if (typeof css !== 'string') {
      this.error('styles.css was not emitted')
    }

    const entry = Object.values(bundle).find(
      file => file.type === 'chunk' && file.isEntry
    )

    if (options.format === 'umd') {
      const withCss = entry.code + injectCss(css)

      this.emitFile({ type: 'asset', fileName: 'index.js', source: withCss })
      this.emitFile({
        type: 'asset',
        fileName: 'ssr.index.js',
        source: withCss
      })
      this.emitFile({
        type: 'asset',
        fileName: 'ssr.nocss.js',
        source: entry.code
      })
    }

    if (options.format === 'es') {
      entry.code += injectCss(css)
    }
  }
})

export default defineConfig({
  plugins: [vue(), legacyOutputs()],
  define: {
    __VERSION__: JSON.stringify(version)
  },
  build: {
    // Vue 2 apps are often still built with webpack 4, which cannot parse
    // optional chaining / nullish coalescing inside node_modules.
    target: 'es2019',
    emptyOutDir: true,
    sourcemap: false,
    lib: {
      entry: 'src/index.js',
      name: 'vue-js-modal',
      formats: ['es', 'umd'],
      cssFileName: 'styles',
      fileName: format => (format === 'es' ? 'index.mjs' : 'index.nocss.js')
    },
    rollupOptions: {
      external: ['vue'],
      output: {
        exports: 'named',
        globals: { vue: 'Vue' }
      }
    }
  },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.js'],
    restoreMocks: true,
    coverage: {
      provider: 'v8',
      include: ['src/**'],
      exclude: ['src/**/*.test.js', 'src/__tests__/**']
    }
  }
})
