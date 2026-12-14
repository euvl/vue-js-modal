/**
 * Nuxt 3 / 4 module: `modules: ['vue-js-modal/nuxt']`.
 *
 * Options come from `vueJsModal: { ... }` in nuxt.config, or inline:
 * `modules: [['vue-js-modal/nuxt', { dialog: true }]]`. They are the
 * plugin's options, plus `css: false` to leave out the default styles.
 *
 * A plain function (no @nuxt/kit), so the package has no dependencies.
 */
import { join } from 'node:path'

const PLUGIN = 'vue-js-modal.plugin.mjs'

export default function vueJsModal(inlineOptions, nuxt) {
  const { css = true, ...options } = {
    ...nuxt.options.vueJsModal,
    ...inlineOptions
  }

  // In the server-rendered page, not injected by script after load.
  if (css) {
    nuxt.options.css.push('vue-js-modal/styles.css')
  }

  nuxt.options.build.templates.push({
    filename: PLUGIN,
    write: true,
    getContents: () =>
      [
        "import { defineNuxtPlugin } from '#app/nuxt'",
        "import VueJSModal from 'vue-js-modal/nocss'",
        '',
        'export default defineNuxtPlugin({',
        "  name: 'vue-js-modal',",
        '  setup(nuxtApp) {',
        `    nuxtApp.vueApp.use(VueJSModal, ${JSON.stringify(options)})`,
        '  }',
        '})',
        ''
      ].join('\n')
  })

  nuxt.options.plugins.push({
    src: join(nuxt.options.buildDir, PLUGIN),
    mode: 'all'
  })

  nuxt.hook('imports:sources', sources => {
    // nocss: the styles come from nuxt.options.css, not injected again
    sources.push({ from: 'vue-js-modal/nocss', imports: ['useModal'] })
  })
}

vueJsModal.getMeta = () =>
  Promise.resolve({
    name: 'vue-js-modal',
    configKey: 'vueJsModal',
    compatibility: { nuxt: '>=3.0.0' }
  })
