import { createLocalVue, mount } from '@vue/test-utils'
import Plugin from '../Plugin'
import Modal from '../components/Modal.vue'

/**
 * Pins the viewport so geometry assertions are deterministic.
 * jsdom reports documentElement.clientWidth as 0 by default.
 */
export const setViewport = (width, height) => {
  Object.defineProperty(window, 'innerWidth', {
    configurable: true,
    value: width
  })
  Object.defineProperty(window, 'innerHeight', {
    configurable: true,
    value: height
  })
  Object.defineProperty(document.documentElement, 'clientWidth', {
    configurable: true,
    value: width
  })
}

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))

/**
 * Lets Vue's <transition> run to completion. jsdom has no CSS transitions,
 * so each phase ends on the next animation frame; a few rounds of
 * nextTick + frame cover enter/leave for both overlay and modal.
 */
export const settle = async (rounds = 6) => {
  for (let i = 0; i < rounds; i++) {
    await Promise.resolve()
    await sleep(20)
  }
}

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

export const keyup = (target, which, key) => {
  const event = new KeyboardEvent('keyup', { key, bubbles: true })
  Object.defineProperty(event, 'which', { value: which })
  target.dispatchEvent(event)
}
