import { createLocalVue, mount } from '@vue/test-utils'
import Plugin from '../Plugin'
import Modal from '../components/Modal.vue'

export {
  setViewport,
  settle,
  keyup,
  mouse,
  touch
} from '@vue-js-modal/test-utils'

export const createModalVue = (options = {}) => {
  const localVue = createLocalVue()
  localVue.use(Plugin, options)
  return localVue
}

/** Element to mount into; VTU 1 replaces the attachTo element. */
export const mountPoint = () => {
  const el = document.createElement('div')
  document.body.appendChild(el)
  return el
}

/**
 * Mounts <Modal> with real transitions (VTU stubs them by default, which
 * would skip the hooks that drive the modal's open/close state machine).
 */
export const mountModal = (localVue, propsData = {}, mountOptions = {}) =>
  mount(Modal, {
    localVue,
    attachTo: mountPoint(),
    stubs: { transition: false },
    propsData: { name: 'test', ...propsData },
    ...mountOptions
  })
