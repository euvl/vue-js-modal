import { mount } from '@vue/test-utils'
import Plugin from '../Plugin'
import Modal from '../components/Modal.vue'
import Dialog from '../components/Dialog.vue'
import Drawer from '../components/Drawer.vue'
import { ModalApiKey, ModalRegistryKey } from '../keys'

export {
  setViewport,
  settle,
  keyup,
  mouse,
  touch
} from '@vue-js-modal/test-utils'

/**
 * One plugin instance shared by every app it is installed in, so tests can
 * mount several modals separately and drive them all through one $modal.
 *
 *   const modalVue = createModalVue(options)
 *   mount(X, { global: { plugins: [modalVue.plugin] } })
 *   modalVue.$modal.show('name')
 */
export const createModalVue = (options = {}) => {
  let api = null
  let registry = null

  const plugin = {
    install(app) {
      if (!api) {
        Plugin.install(app, options)
        api = app.config.globalProperties.$modal
        registry = app._context.provides[ModalRegistryKey]
        return
      }

      app.config.globalProperties.$modal = api
      app.provide(ModalApiKey, api)
      app.provide(ModalRegistryKey, registry)
      app.component(api.context.componentName, Modal)
      if (options.dialog) {
        app.component(options.dialogComponentName || 'VDialog', Dialog)
      }
      if (options.drawer) {
        app.component(options.drawerComponentName || 'VDrawer', Drawer)
      }
    }
  }

  return {
    plugin,
    get $modal() {
      return api
    }
  }
}

/** { 'before-open': fn } -> { onBeforeOpen: fn } (Vue 3 listener props) */
export const toListenerProps = listeners =>
  Object.fromEntries(
    Object.entries(listeners).map(([event, fn]) => [
      'on' + event.replace(/(^|-)(\w)/g, (_, dash, char) => char.toUpperCase()),
      fn
    ])
  )

/** Element to mount into. */
export const mountPoint = () => {
  const el = document.createElement('div')
  document.body.appendChild(el)
  return el
}

/**
 * Mounts <Modal> with real transitions (test-utils stubs them by default,
 * which would skip the hooks that drive the modal's open/close state).
 */
export const mountModal = (
  modalVue,
  props = {},
  { listeners = {}, ...mountOptions } = {}
) =>
  mount(Modal, {
    attachTo: mountPoint(),
    ...mountOptions,
    props: { name: 'test', ...toListenerProps(listeners), ...props },
    global: {
      plugins: [modalVue.plugin],
      stubs: { transition: false, teleport: true }
    }
  })
