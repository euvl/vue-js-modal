import { describe, it, expect, vi } from 'vitest'
import Vue from 'vue'
import { createLocalVue } from '@vue/test-utils'
import PluginCore from './PluginCore'
import Plugin from './Plugin'
import Modal from './components/Modal.vue'
import Dialog from './components/Dialog.vue'
import { UNSUPPORTED_ARGUMENT_ERROR } from './utils/errors'

Vue.config.productionTip = false
Vue.config.devtools = false

const recordToggles = core => {
  const calls = []
  core.subscription.$on('toggle', (...args) => calls.push(args))
  return calls
}

describe('PluginCore', () => {
  it('defaults the component name to "Modal"', () => {
    expect(PluginCore(Vue).context.componentName).toBe('Modal')
    expect(PluginCore(Vue, { componentName: 'X' }).context.componentName).toBe(
      'X'
    )
  })

  it('show(name, params) broadcasts an "open" toggle', () => {
    const core = PluginCore(Vue)
    const calls = recordToggles(core)

    core.show('login', { a: 1 })

    expect(calls).toEqual([['login', true, { a: 1 }]])
  })

  it('hide(name, params) broadcasts a "close" toggle', () => {
    const core = PluginCore(Vue)
    const calls = recordToggles(core)

    core.hide('login', { a: 1 })

    expect(calls).toEqual([['login', false, { a: 1 }]])
  })

  it('toggle(name) broadcasts an undefined state so each modal flips itself', () => {
    const core = PluginCore(Vue)
    const calls = recordToggles(core)

    core.toggle('login')

    expect(calls).toEqual([['login', undefined, undefined]])
  })

  it('hideAll() broadcasts "hide-all"', () => {
    const core = PluginCore(Vue)
    const spy = vi.fn()
    core.subscription.$on('hide-all', spy)

    core.hideAll()

    expect(spy).toHaveBeenCalledTimes(1)
  })

  it.each([
    ['an options object', { template: '<div/>' }],
    ['a constructor', Vue.extend({})],
    ['an async component', () => Promise.resolve({})]
  ])(
    'show(%s) adds a dynamic modal, merging dynamicDefaults',
    (_, component) => {
      const core = PluginCore(Vue, {
        dynamicDefaults: { draggable: true, height: 'auto' }
      })
      const add = vi.fn()
      core.context.root = { __modalContainer: { add } }
      const listeners = { closed: () => {} }

      core.show(component, { p: 1 }, { s: 1 }, { height: 200 }, listeners)

      expect(add).toHaveBeenCalledWith(
        component,
        { p: 1 },
        { s: 1 },
        { draggable: true, height: 200 },
        listeners
      )
    }
  )

  it('show(component) before any container exists is a silent no-op', () => {
    const core = PluginCore(Vue)
    expect(() => core.show({ template: '<div/>' })).not.toThrow()
  })

  it.each([[42], [undefined], [true]])(
    'show(%j) warns about an unsupported argument',
    arg => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
      PluginCore(Vue).show(arg)
      expect(warn).toHaveBeenCalledWith(UNSUPPORTED_ARGUMENT_ERROR, arg)
    }
  )

  // typeof null === 'object', so null is routed to the dynamic-modal path
  // instead of being reported as unsupported.
  it.fails(
    'BUG: show(null) warns instead of being treated as a component',
    () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
      PluginCore(Vue).show(null)
      expect(warn).toHaveBeenCalled()
    }
  )
})

describe('Plugin.install', () => {
  it('registers <Modal> globally and exposes $modal', () => {
    const localVue = createLocalVue()
    localVue.use(Plugin)

    expect(localVue.options.components.Modal).toBeDefined()
    expect(typeof localVue.prototype.$modal.show).toBe('function')
  })

  it('honours componentName', () => {
    const localVue = createLocalVue()
    localVue.use(Plugin, { componentName: 'VModal' })

    expect(localVue.options.components.VModal).toBeDefined()
    expect(localVue.options.components.Modal).toBeUndefined()
  })

  it('registers the dialog only when asked, under the default or custom name', () => {
    const a = createLocalVue()
    a.use(Plugin)
    expect(a.options.components.VDialog).toBeUndefined()

    const b = createLocalVue()
    b.use(Plugin, { dialog: true })
    expect(b.options.components.VDialog).toBeDefined()

    const c = createLocalVue()
    c.use(Plugin, { dialog: true, dialogComponentName: 'MyDialog' })
    expect(c.options.components.MyDialog).toBeDefined()
  })

  it('is idempotent', () => {
    const localVue = createLocalVue()
    localVue.use(Plugin)
    const first = localVue.prototype.$modal
    Plugin.install(localVue, { componentName: 'Other' })

    expect(localVue.prototype.$modal).toBe(first)
    expect(localVue.options.components.Other).toBeUndefined()
  })

  it('creates the dynamic-modal container once, on first access from a component', () => {
    const localVue = createLocalVue()
    localVue.use(Plugin)
    const before = document.querySelectorAll('#modals-container').length

    const a = new localVue({ render: h => h('div') })
    const plugin = a.$modal
    a.$modal
    new localVue({ render: h => h('div') }).$modal

    expect(plugin.context.root).toBe(a)
    expect(a.__modalContainer).toBeDefined()
    expect(document.querySelectorAll('#modals-container').length).toBe(
      before + 1
    )
  })

  it('exports the components as named exports', async () => {
    const lib = await import('./index')
    expect(lib.default).toBe(Plugin)
    expect(lib.Modal).toBe(Modal)
    expect(lib.Dialog).toBe(Dialog)
  })

  // The build never substitutes this placeholder; dist ships it verbatim.
  it.fails('BUG: exports the real package version', async () => {
    const { version } = await import('./index')
    expect(version).not.toBe('__VERSION__')
  })
})
