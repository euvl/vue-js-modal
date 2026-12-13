import Vue, { PluginObject, ComponentOptions, AsyncComponent } from 'vue'

export declare interface VueJSModalOptions {
  componentName?: string
  dialog?: boolean
  dialogComponentName?: string
  dynamicDefaults?: object
}

declare const VueJSModal: PluginObject<VueJSModalOptions>

/** The modal component, for local registration. */
export declare const Modal: ComponentOptions<Vue>
/** The dialog component, for local registration. */
export declare const Dialog: ComponentOptions<Vue>
/** Package version. */
export declare const version: string

declare interface VModal {
  show(name: string, params?: object): void
  show(
    component: typeof Vue | ComponentOptions<Vue> | AsyncComponent,
    componentProps?: object,
    modalProps?: object,
    modalEvents?: object,
    componentSlots?: object
  ): void
  hide(name: string, params?: object): void
  hideAll(): void
  toggle(name: string, params?: object): void
}

declare module 'vue/types/vue' {
  interface Vue {
    $modal: VModal
  }
}

export default VueJSModal
