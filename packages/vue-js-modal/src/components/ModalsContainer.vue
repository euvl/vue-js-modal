<script>
import { h, markRaw, mergeProps, toHandlers } from 'vue'
import { generateId, isFunction } from '@vue-js-modal/core'
import Modal from './Modal.vue'

const PREFIX = 'dynamic_modal_'

/** Slots may be VNodes or functions of the slot scope; Vue 3 wants functions. */
const toSlots = slots =>
  Object.fromEntries(
    Object.entries(slots).map(([name, slot]) => [
      name,
      isFunction(slot) ? slot : () => slot
    ])
  )

export default {
  name: 'VueJsModalsContainer',
  data() {
    return {
      modals: []
    }
  },
  created() {
    // Not reactive: written from ref callbacks during render.
    this.instances = {}
  },
  methods: {
    add(
      component,
      componentAttrs = {},
      modalAttrs = {},
      modalListeners = {},
      componentSlots = {}
    ) {
      const id = generateId()
      const name = modalAttrs.name || PREFIX + id

      this.modals.push(
        markRaw({
          id,
          modalAttrs: { ...modalAttrs, name },
          modalListeners,
          component: markRaw(component),
          componentAttrs,
          componentSlots: toSlots(componentSlots)
        })
      )

      this.$nextTick(() => {
        const instance = this.instances[id]
        instance?.toggle(true)

        // before-open can cancel the opening; then "closed" never fires.
        if (instance && !instance.isOpen) {
          this.remove(id)
        }
      })
    },
    remove(id) {
      const index = this.modals.findIndex(modal => modal.id === id)

      if (index !== -1) {
        this.modals.splice(index, 1)
      }
    }
  },
  render() {
    return h(
      'div',
      { id: 'modals-container' },
      this.modals.map(modal => {
        const { name } = modal.modalAttrs

        return h(
          Modal,
          mergeProps(modal.modalAttrs, toHandlers(modal.modalListeners), {
            key: modal.id,
            ref: instance => {
              if (instance) this.instances[modal.id] = instance
              else delete this.instances[modal.id]
            },
            onClosed: () => this.remove(modal.id)
          }),
          () =>
            h(
              modal.component,
              {
                ...modal.componentAttrs,
                onClose: params => this.$modal.hide(name, params)
              },
              modal.componentSlots
            )
        )
      })
    )
  }
}
</script>
