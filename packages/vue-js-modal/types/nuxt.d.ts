import type { VueJSModalOptions } from './index'

export interface ModuleOptions extends VueJSModalOptions {
  /** Add vue-js-modal/styles.css to the page. Default true. */
  css?: boolean
}

/** Nuxt 3 / 4 module: `modules: ['vue-js-modal/nuxt']`. */
declare function vueJsModal(inlineOptions: ModuleOptions, nuxt: any): void
declare namespace vueJsModal {
  function getMeta(): Promise<{ name: string; configKey: string }>
}
export default vueJsModal

declare module '@nuxt/schema' {
  interface NuxtConfig {
    /** vue-js-modal options, with `modules: ['vue-js-modal/nuxt']`. */
    vueJsModal?: ModuleOptions
  }
  interface NuxtOptions {
    vueJsModal?: ModuleOptions
  }
}
