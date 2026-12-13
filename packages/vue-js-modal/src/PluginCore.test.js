import { describe, it, expect, vi, afterEach } from 'vitest'
import { createApp, defineComponent, h } from 'vue'
import { createModalApi, createRegistry } from './PluginCore'
import Plugin, { useModal } from './Plugin'
import Modal from './components/Modal.vue'
import Dialog from './components/Dialog.vue'
import { UNSUPPORTED_ARGUMENT_ERROR } from './utils/errors'

/** Stand-ins for mounted modals: record toggles, track isOpen. */
const fakeModal = (isOpen = false) => ({
  isOpen,
  calls: [],
  toggle(state, params) {
    this.calls.push([state, params])
    this.isOpen = state
  }
})

const setup = (options = {}) => {
  const registry = createRegistry()
  const api = createModalApi(createApp({}), options, registry)
  return { registry, api }
}

afterEach(() => {
  document.body.innerHTML = ''
})

describe('registry', () => {
  it('keeps several modals per name and forgets empty names', () => {
    const registry = createRegistry()
    const a = fakeModal()
    const b = fakeModal()

    registry.add('x', a)
    registry.add('x', b)
    expect(registry.get('x')).toEqual([a, b])
    expect(registry.all()).toEqual([a, b])

    registry.remove('x', a)
    registry.remove('x', b)
    registry.remove('missing', a)
    expect(registry.get('x')).toEqual([])
    expect(registry.all()).toEqual([])
  })
})

describe('$modal API', () => {
  it('defaults the component name to "Modal"', () => {
    expect(setup().api.context.componentName).toBe('Modal')
    expect(setup({ componentName: 'X' }).api.context.componentName).toBe('X')
  })

  it('show/hide(name, params) toggle every modal with that name only', () => {
    const { registry, api } = setup()
    const login = [fakeModal(), fakeModal()]
    const other = fakeModal()
    login.forEach(m => registry.add('login', m))
    registry.add('other', other)

    api.show('login', { a: 1 })
    api.hide('login', { b: 2 })

    for (const modal of login) {
      expect(modal.calls).toEqual([
        [true, { a: 1 }],
        [false, { b: 2 }]
      ])
    }
    expect(other.calls).toEqual([])
  })

  it('toggle(name) flips each modal from its own state', () => {
    const { registry, api } = setup()
    const open = fakeModal(true)
    const closed = fakeModal(false)
    registry.add('x', open)
    registry.add('x', closed)

    api.toggle('x', { p: 1 })

    expect(open.calls).toEqual([[false, { p: 1 }]])
    expect(closed.calls).toEqual([[true, { p: 1 }]])
  })

  it('hideAll() closes every registered modal', () => {
    const { registry, api } = setup()
    const a = fakeModal(true)
    const b = fakeModal(true)
    registry.add('a', a)
    registry.add('b', b)

    api.hideAll()

    expect(a.calls).toEqual([[false, undefined]])
    expect(b.calls).toEqual([[false, undefined]])
  })

  it('isOpen(name) reflects the registered modals', () => {
    const { registry, api } = setup()
    registry.add('a', fakeModal(false))
    expect(api.isOpen('a')).toBe(false)

    registry.add('a', fakeModal(true))
    expect(api.isOpen('a')).toBe(true)
    expect(api.isOpen('missing')).toBe(false)
  })

  it('show(unknown name) is a no-op', () => {
    expect(() => setup().api.show('nope')).not.toThrow()
  })

  it.each([[42], [undefined], [true], [null]])(
    'show(%j) warns about an unsupported argument',
    arg => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
      setup().api.show(arg)
      expect(warn).toHaveBeenCalledWith(UNSUPPORTED_ARGUMENT_ERROR, arg)
    }
  )

  it.each([
    ['an options object', { render: () => h('div') }],
    ['a defineComponent result', defineComponent({ render: () => h('div') })],
    ['a functional component', () => h('div')]
  ])(
    'show(%s) creates one dynamic-modal container and renders it',
    async (_, component) => {
      const { api } = setup()

      api.show(component)
      api.show(component)
      await new Promise(r => setTimeout(r, 0))

      expect(document.querySelectorAll('#modals-container')).toHaveLength(1)
    }
  )
})

describe('Plugin.install', () => {
  const mountApp = (options, setupFn) => {
    const app = createApp({ setup: setupFn, render: () => h('div') })
    app.use(Plugin, options)
    app.mount(document.createElement('div'))
    return app
  }

  it('registers <Modal> globally and exposes $modal', () => {
    const app = mountApp()
    expect(app.component('Modal')).toBe(Modal)
    expect(typeof app.config.globalProperties.$modal.show).toBe('function')
  })

  it('honours componentName', () => {
    const app = mountApp({ componentName: 'VModal' })
    expect(app.component('VModal')).toBe(Modal)
    expect(app.component('Modal')).toBeUndefined()
  })

  it('registers the dialog only when asked, under the default or custom name', () => {
    expect(mountApp().component('VDialog')).toBeUndefined()
    expect(mountApp({ dialog: true }).component('VDialog')).toBe(Dialog)
    expect(
      mountApp({ dialog: true, dialogComponentName: 'MyDialog' }).component(
        'MyDialog'
      )
    ).toBe(Dialog)
  })

  it('is idempotent', () => {
    const app = createApp({})
    app.use(Plugin)
    const first = app.config.globalProperties.$modal
    Plugin.install(app, { componentName: 'Other' })

    expect(app.config.globalProperties.$modal).toBe(first)
    expect(app.component('Other')).toBeUndefined()
  })

  it('useModal() returns the same API inside setup()', () => {
    let fromSetup
    const app = mountApp({}, () => {
      fromSetup = useModal()
    })
    expect(fromSetup).toBe(app.config.globalProperties.$modal)
  })

  it('useModal() without the plugin throws a helpful error', () => {
    const app = createApp({
      setup() {
        useModal()
      },
      render: () => null
    })
    app.config.warnHandler = () => {}
    expect(() => app.mount(document.createElement('div'))).toThrow(
      /app\.use\(VModal\)/
    )
  })

  it('removes the dynamic-modal container when the app unmounts', async () => {
    const app = mountApp()
    app.config.globalProperties.$modal.show({ render: () => h('div') })
    expect(document.querySelectorAll('#modals-container')).toHaveLength(1)

    app.unmount()
    expect(document.querySelectorAll('#modals-container')).toHaveLength(0)
  })

  it('exports the plugin, components and useModal', async () => {
    const lib = await import('./index')
    expect(lib.default).toBe(Plugin)
    expect(lib.Modal).toBe(Modal)
    expect(lib.Dialog).toBe(Dialog)
    expect(lib.useModal).toBe(useModal)
    expect(lib.EscapeStrategy).toEqual({
      Close: 'close',
      None: 'none',
      Pass: 'pass'
    })
  })

  it('exports the real package version', async () => {
    const { version } = await import('./index')
    const pkg = await import('../package.json')
    expect(version).toBe(pkg.version)
  })
})
