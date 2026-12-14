/**
 * The Nuxt module (nuxt/module.mjs), run against a stand-in for the nuxt
 * object. The real thing is checked by building Nuxt 3 and 4 apps.
 */
import { describe, it, expect } from 'vitest'
import vueJsModal from '../nuxt/module.mjs'

const fakeNuxt = (config = {}) => {
  const hooks = {}

  return {
    options: {
      buildDir: '/app/.nuxt',
      css: [],
      plugins: [],
      build: { templates: [] },
      ...config
    },
    hook: (name, fn) => (hooks[name] = fn),
    hooks
  }
}

const pluginSource = nuxt => nuxt.options.build.templates[0].getContents()

describe('Nuxt module', () => {
  it('adds the plugin, the styles and the useModal auto-import', () => {
    const nuxt = fakeNuxt()
    vueJsModal({}, nuxt)

    expect(nuxt.options.css).toEqual(['vue-js-modal/styles.css'])
    expect(nuxt.options.plugins).toEqual([
      { src: '/app/.nuxt/vue-js-modal.plugin.mjs', mode: 'all' }
    ])
    expect(pluginSource(nuxt)).toContain("from 'vue-js-modal/nocss'")
    expect(pluginSource(nuxt)).toContain('nuxtApp.vueApp.use(VueJSModal, {})')

    const sources = []
    nuxt.hooks['imports:sources'](sources)
    expect(sources).toEqual([
      { from: 'vue-js-modal/nocss', imports: ['useModal'] }
    ])
  })

  it('passes the vueJsModal config, with inline options over it', () => {
    const nuxt = fakeNuxt({
      vueJsModal: { dialog: true, componentName: 'AppModal' }
    })
    vueJsModal({ componentName: 'Popup' }, nuxt)

    expect(pluginSource(nuxt)).toContain(
      'nuxtApp.vueApp.use(VueJSModal, {"dialog":true,"componentName":"Popup"})'
    )
  })

  it('css: false leaves the styles out (and out of the plugin options)', () => {
    const nuxt = fakeNuxt()
    vueJsModal({ css: false, dialog: true }, nuxt)

    expect(nuxt.options.css).toEqual([])
    expect(pluginSource(nuxt)).toContain('{"dialog":true}')
  })

  it('declares its name and config key', async () => {
    await expect(vueJsModal.getMeta()).resolves.toMatchObject({
      name: 'vue-js-modal',
      configKey: 'vueJsModal'
    })
  })
})
