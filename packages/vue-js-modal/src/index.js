import Plugin from './Plugin'

export { useModal } from './Plugin'
export { default as Modal } from './components/Modal.vue'
export { default as Dialog } from './components/Dialog.vue'
export { default as Drawer } from './components/Drawer.vue'
export { EscapeStrategy } from '@vue-js-modal/core'

/* global __VERSION__ -- replaced at build time, see vite.config.mjs */
export const version = __VERSION__

export default Plugin
