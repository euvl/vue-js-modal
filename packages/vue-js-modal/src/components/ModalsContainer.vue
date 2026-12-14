<script>
/**
 * Renders modals shown with $modal.show(Component, ...). The plugin mounts
 * one per app, with the app's context, and talks to it through expose().
 */
import {
  defineComponent,
  h,
  markRaw,
  mergeProps,
  nextTick,
  onBeforeUnmount,
  reactive,
  toHandlers
} from 'vue'
import Modal from './Modal.vue'
import Drawer from './Drawer.vue'

const PREFIX = 'dynamic_modal_'

/**
 * modalProps.drawer renders a <Drawer>: true for the default side, or the
 * side ("left", "right", "top", "bottom").
 */
const wrapperOf = ({ drawer, ...attrs }) =>
  drawer
    ? {
        component: Drawer,
        attrs: typeof drawer === 'string' ? { side: drawer, ...attrs } : attrs
      }
    : { component: Modal, attrs }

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
    const modals = reactive([])
    // Modal instances by id; not reactive, written from ref callbacks
    const instances = {}
    // Ids added in this tick and not opened yet
    const pending = new Set()

    /* Removes a modal and reports what it was closed with */
    const finish = (id, result) => {
      const index = modals.findIndex(modal => modal.id === id)

      if (index !== -1) {
        const [modal] = modals.splice(index, 1)
        modal.onDone?.(result)
      }
    }

    /** Adds a modal and opens it on the next tick; returns { id, name }. */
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

      pending.add(id)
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
        // Closed before it opened (see close and dismissPending)
        if (!pending.delete(id)) return

        const instance = instances[id]
        instance?.toggle(true)

        // before-open can cancel the opening; then "closed" never fires.
        if (instance && !instance.isOpen) {
          finish(id)
        }
      })

      return { id, name }
    }

    /** Closes one modal, also before it has opened. */
    const close = (id, value) => {
      if (pending.delete(id)) {
        finish(id, value)
      } else {
        instances[id]?.toggle(false, value)
      }
    }

    /**
     * Closes the modals with this name (every one without a name) that were
     * shown in this tick and have not opened yet.
     */
    const dismissPending = (name, value) => {
      for (const modal of [...modals]) {
        if (name === undefined || modal.modalAttrs.name === name) {
          if (pending.delete(modal.id)) finish(modal.id, value)
        }
      }
    }

    // The app is going away: settle whatever is still open.
    onBeforeUnmount(() => {
      for (const modal of [...modals]) finish(modal.id)
    })

    /** Shown in this tick and not opened yet */
    const isPending = name =>
      modals.some(
        modal => modal.modalAttrs.name === name && pending.has(modal.id)
      )

    expose({ add, close, dismissPending, isPending })

    return () =>
      h(
        'div',
        { id: 'modals-container' },
        modals.map(modal => {
          const wrapper = wrapperOf(modal.modalAttrs)

          return h(
            wrapper.component,
            mergeProps(wrapper.attrs, toHandlers(modal.modalListeners), {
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
                // Closes this modal only, not others sharing its name
                mergeProps(modal.componentAttrs, {
                  onClose: params => close(modal.id, params)
                }),
                modal.componentSlots
              )
          )
        })
      )
  }
})
</script>
