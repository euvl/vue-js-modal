import Modal from './components/Modal.vue'
import Dialog from './components/Dialog.vue'
import PluginCore from './PluginCore'

const Plugin = {
  install(Vue, options = {}) {
    if (Vue.prototype.$modal) {
      return
    }

    // PluginCore is a factory (arrow function), not a constructor.
    const plugin = PluginCore(Vue, options)

    Object.defineProperty(Vue.prototype, '$modal', {
      get: function () {
        /**
         * The "this" scope is the scope of the component that calls this.$modal
         */
        const caller = this
        /**
         * The this.$modal can be called only from inside the vue components so this check is not really needed...
         */
        if (caller instanceof Vue) {
          const root = caller.$root

          // The container lives in document.body, so it can only be
          // created in the browser. Server renders (e.g. <v-dialog>, which
          // reads $modal in its template) must not try.
          if (!plugin.context.root && typeof document !== 'undefined') {
            plugin.setDynamicModalContainer(root)
          }
        }

        return plugin
      }
    })

    /**
     * Sets custom component name (if provided)
     */
    Vue.component(plugin.context.componentName, Modal)

    /**
     * Registration of <Dialog/> component
     */
    if (options.dialog) {
      const componentName = options.dialogComponentName || 'VDialog'
      Vue.component(componentName, Dialog)
    }
  }
}

export default Plugin
