import { createVNode, render } from 'vue'
import { createDivInBody } from '@vue-js-modal/core'
import ModalsContainer from './components/ModalsContainer.vue'
import { UNSUPPORTED_ARGUMENT_ERROR } from './utils/errors'

/**
 * Modals mounted in the app, by name. Several modals may share a name; they
 * all respond to it.
 */
export const createRegistry = () => {
  const byName = new Map()

  return {
    add(name, modal) {
      if (!byName.has(name)) byName.set(name, new Set())
      byName.get(name).add(modal)
    },
    remove(name, modal) {
      const modals = byName.get(name)
      if (!modals) return
      modals.delete(modal)
      if (!modals.size) byName.delete(name)
    },
    get(name) {
      return [...(byName.get(name) || [])]
    },
    all() {
      return [...byName.values()].flatMap(modals => [...modals])
    }
  }
}

/**
 * The $modal API for one app.
 *
 * Dynamic modals render in a container appended to <body>, created on first
 * use (browser only) with the app's context, so globally registered
 * components, plugins and provides work inside them.
 */
export const createModalApi = (
  app,
  options = {},
  registry = createRegistry()
) => {
  const context = {
    componentName: options.componentName || 'Modal'
  }

  let container = null

  const getContainer = () => {
    if (container || typeof document === 'undefined') return container

    const element = createDivInBody()
    const vnode = createVNode(ModalsContainer)
    vnode.appContext = app._context
    render(vnode, element)
    container = vnode.component.proxy

    app.onUnmount?.(() => {
      render(null, element)
      element.remove()
      container = null
    })

    return container
  }

  const showStaticModal = (name, params) => {
    registry.get(name).forEach(modal => modal.toggle(true, params))
  }

  /**
   * show(component, componentProps, modalProps, modalEvents, componentSlots)
   */
  const showDynamicModal = (
    component,
    componentProps,
    modalProps = {},
    modalEvents,
    componentSlots
  ) => {
    getContainer()?.add(
      component,
      componentProps,
      { ...options.dynamicDefaults, ...modalProps },
      modalEvents,
      componentSlots
    )
  }

  const show = (...args) => {
    const [modal] = args

    if (typeof modal === 'string') {
      showStaticModal(...args)
    } else if (
      modal !== null &&
      (typeof modal === 'object' || typeof modal === 'function')
    ) {
      showDynamicModal(...args)
    } else {
      console.warn(UNSUPPORTED_ARGUMENT_ERROR, modal)
    }
  }

  const hide = (name, params) => {
    registry.get(name).forEach(modal => modal.toggle(false, params))
  }

  const toggle = (name, params) => {
    registry.get(name).forEach(modal => modal.toggle(!modal.isOpen, params))
  }

  const hideAll = () => {
    registry.all().forEach(modal => modal.toggle(false))
  }

  /**
   * Whether a modal with this name is open, or is a dynamic modal shown but
   * not rendered yet (so two show() calls in one tick can be told apart).
   */
  const isOpen = name =>
    registry.get(name).some(modal => modal.isOpen) ||
    Boolean(
      container?.modals.some(
        record =>
          record.modalAttrs.name === name && !container.instances[record.id]
      )
    )

  return { context, show, hide, hideAll, toggle, isOpen }
}
