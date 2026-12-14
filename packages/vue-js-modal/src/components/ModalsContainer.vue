<script>
/**
 * Renders modals shown with $modal.show(Component, ...). The plugin mounts
 * one per app, with the app's context, and talks to it through expose().
 */
import {
  defineComponent,
  h,
  inject,
  markRaw,
  mergeProps,
  nextTick,
  onBeforeUnmount,
  reactive,
  toHandlers
} from 'vue'
import Modal from './Modal.vue'
import { ModalApiKey } from '../keys'

const PREFIX = 'dynamic_modal_'

/** Slots may be VNodes or functions of the slot scope; Vue 3 wants functions. */
const toSlots = slots =>
  Object.fromEntries(
    Object.entries(slots).map(([name, slot]) => [
      name,
      typeof slot === 'function' ? slot : () => slot
    ])
  )

let nextId = 0

export default defineComponent({
  name: 'VueJsModalsContainer',
  setup(_, { expose }) {
    const $modal = inject(ModalApiKey)
    const modals = reactive([])
    // Modal instances by id; not reactive, written from ref callbacks
    const instances = {}

    /* Removes a modal and reports what it was closed with */
    const finish = (id, result) => {
      const index = modals.findIndex(modal => modal.id === id)

      if (index !== -1) {
        const [modal] = modals.splice(index, 1)
        modal.onDone?.(result)
      }
    }

    /** Adds a modal and opens it on the next tick; returns its name. */
    const add = (
      component,
      componentAttrs = {},
      modalAttrs = {},
      modalListeners = {},
      componentSlots = {},
      onDone
    ) => {
      const id = String(nextId++)
      const name = modalAttrs.name || PREFIX + id

      modals.push(
        markRaw({
          id,
          modalAttrs: { ...modalAttrs, name },
          modalListeners,
          component: markRaw(component),
          componentAttrs,
          componentSlots: toSlots(componentSlots),
          onDone
        })
      )

      nextTick(() => {
        const instance = instances[id]
        instance?.toggle(true)

        // before-open can cancel the opening; then "closed" never fires.
        if (instance && !instance.isOpen) {
          finish(id)
        }
      })

      return name
    }

    // The app is going away: settle whatever is still open.
    onBeforeUnmount(() => {
      for (const modal of [...modals]) finish(modal.id)
    })

    /** Shown in this tick and not rendered yet */
    const isPending = name =>
      modals.some(
        modal => modal.modalAttrs.name === name && !instances[modal.id]
      )

    expose({ add, isPending })

    return () =>
      h(
        'div',
        { id: 'modals-container' },
        modals.map(modal =>
          h(
            Modal,
            mergeProps(modal.modalAttrs, toHandlers(modal.modalListeners), {
              key: modal.id,
              ref: instance => {
                if (instance) instances[modal.id] = instance
                else delete instances[modal.id]
              },
              onClosed: event => finish(modal.id, event.params)
            }),
            () =>
              h(
                modal.component,
                {
                  ...modal.componentAttrs,
                  onClose: params => $modal.hide(modal.modalAttrs.name, params)
                },
                modal.componentSlots
              )
          )
        )
      )
  }
})
</script>
