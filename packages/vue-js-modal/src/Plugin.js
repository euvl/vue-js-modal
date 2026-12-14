import { inject } from 'vue'
import Modal from './components/Modal.vue'
import Dialog from './components/Dialog.vue'
import Drawer from './components/Drawer.vue'
import { createModalApi, createRegistry } from './PluginCore'
import { ModalApiKey, ModalRegistryKey } from './keys'

const Plugin = {
  install(app, options = {}) {
    if (app.config.globalProperties.$modal) {
      return
    }

    const registry = createRegistry()
    const api = createModalApi(app, options, registry)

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

/** The $modal API, for <script setup> and composables. */
export const useModal = () => {
  const api = inject(ModalApiKey, null)

  if (!api) {
    throw new Error(
      '[vue-js-modal] useModal() needs the plugin: app.use(VModal)'
    )
  }

  return api
}

export default Plugin
