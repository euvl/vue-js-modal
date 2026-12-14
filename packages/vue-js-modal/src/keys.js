/**
 * provide/inject keys. Registered symbols, so the builds share them: the
 * plugin installed from 'vue-js-modal/nocss' is found by useModal() and
 * <Modal> imported from 'vue-js-modal' (as the Nuxt module does).
 */
export const ModalApiKey = Symbol.for('vue-js-modal')
export const ModalRegistryKey = Symbol.for('vue-js-modal registry')
