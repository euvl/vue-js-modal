import { createVNode, render } from 'vue'
import { Dom } from '@vue-js-modal/core'
import ModalsContainer from './components/ModalsContainer.vue'
import { UNSUPPORTED_ARGUMENT_ERROR } from './utils/errors'

const isComponent = value =>
  value !== null && (typeof value === 'object' || typeof value === 'function')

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

    const element = Dom.createDivInBody()
    const vnode = createVNode(ModalsContainer)
    vnode.appContext = app._context
    render(vnode, element)
    container = vnode.component.exposed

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

  /**
   * open(name, params): shows the modals with this name (a <Modal>, a
   * <VDialog>) and resolves with what the first of them is closed with:
   * hide(name, value), or a dialog button's value. Undefined when none is
   * mounted, before-open cancels, or it is dismissed.
   */
  const openStatic = (name, params) => {
    // A typo would otherwise resolve with undefined, like a dismissal.
    // Not on the server, where no modal is mounted.
    if (!registry.get(name).length && typeof document !== 'undefined') {
      console.warn(`[vue-js-modal] open("${name}"): no modal has this name`)
    }

    const opened = registry.get(name).filter(modal => {
      modal.toggle(true, params)
      return modal.isOpen
    })

    const result = opened.length
      ? Promise.race(opened.map(modal => modal.whenClosed()))
      : Promise.resolve(undefined)

    return Object.assign(result, {
      name,
      close: value => hide(name, value)
    })
  }

  /**
   * open(component, componentProps, modalProps): shows a dynamic modal and
   * returns a promise of what it is closed with (undefined for Escape, an
   * overlay click or hideAll), with close(value) and name on it.
   */
  const open = (component, componentProps, modalProps = {}) => {
    if (typeof component === 'string') {
      return openStatic(component, componentProps)
    }

    let done
    const result = new Promise(resolve => {
      done = resolve
    })

    const added = isComponent(component)
      ? getContainer()?.add(
          component,
          componentProps,
          { ...options.dynamicDefaults, ...modalProps },
          {},
          {},
          done
        )
      : console.warn(UNSUPPORTED_ARGUMENT_ERROR, component)

    // Nothing to render (server side, or not a component): settle now.
    if (!added) done()

    return Object.assign(result, {
      name: added?.name,
      // This modal only, also before it has opened
      close: value => {
        if (added) container?.close(added.id, value)
      }
    })
  }

  const show = (...args) => {
    const [modal] = args

    if (typeof modal === 'string') {
      showStaticModal(...args)
    } else if (isComponent(modal)) {
      showDynamicModal(...args)
    } else {
      console.warn(UNSUPPORTED_ARGUMENT_ERROR, modal)
    }
  }

  // Dynamic modals shown in this tick are not registered yet: the
  // container closes those.
  const hide = (name, params) => {
    container?.dismissPending(name, params)
    registry.get(name).forEach(modal => modal.toggle(false, params))
  }

  const toggle = (name, params) => {
    if (container?.isPending(name)) {
      container.dismissPending(name, params)
      return
    }
    registry.get(name).forEach(modal => modal.toggle(!modal.isOpen, params))
  }

  const hideAll = () => {
    container?.dismissPending()
    registry.all().forEach(modal => modal.toggle(false))
  }

  /**
   * Whether a modal with this name is open, or is a dynamic modal shown but
   * not rendered yet (so two show() calls in one tick can be told apart).
   */
  const isOpen = name =>
    registry.get(name).some(modal => modal.isOpen) ||
    Boolean(container?.isPending(name))

  return { context, open, show, hide, hideAll, toggle, isOpen }
}
