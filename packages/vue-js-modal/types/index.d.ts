import type { App, Component, Plugin, Slot, VNode } from 'vue'

export interface VueJSModalOptions {
  /** Global name of the modal component. Default "Modal". */
  componentName?: string
  /** Register the dialog component. */
  dialog?: boolean
  /** Global name of the dialog component. Default "VDialog". */
  dialogComponentName?: string
  /** Modal props applied to every dynamic modal. */
  dynamicDefaults?: Record<string, unknown>
}

/** Payload of before-open / opened / before-close / closed / resize. */
export interface ModalEvent {
  name: string
  ref: HTMLElement | null
  state?: 'before-open' | 'opened' | 'before-close' | 'closed'
  params?: unknown
  /** before-open / before-close only: stop the modal from opening/closing. */
  cancel?: () => void
  /** resize only */
  size?: { width: number; height: number }
}

export type ModalSlots = Record<string, Slot | VNode | VNode[]>

export interface ModalApi {
  show(name: string, params?: unknown): void
  show(
    component: Component,
    componentProps?: Record<string, unknown>,
    modalProps?: Record<string, unknown>,
    modalEvents?: Record<string, (...args: any[]) => unknown>,
    componentSlots?: ModalSlots
  ): void
  hide(name: string, params?: unknown): void
  hideAll(): void
  toggle(name: string, params?: unknown): void
  /** Open, or a dynamic modal shown but not rendered yet. */
  isOpen(name: string): boolean
  readonly context: { readonly componentName: string }
}

declare const VueJSModal: Plugin<[VueJSModalOptions?]> & {
  install(app: App, options?: VueJSModalOptions): void
}

/** The $modal API, inside setup(). Throws if the plugin is not installed. */
export declare function useModal(): ModalApi

/** Escape key strategy for the `escape` prop of <modal>. */
export type EscapeStrategy = 'close' | 'none' | 'pass'
export declare const EscapeStrategy: {
  readonly Close: 'close'
  readonly None: 'none'
  readonly Pass: 'pass'
}

/** The modal component, for local registration. */
export declare const Modal: Component
/** The dialog component, for local registration. */
export declare const Dialog: Component
/** Package version. */
export declare const version: string

declare module 'vue' {
  interface ComponentCustomProperties {
    $modal: ModalApi
  }
}

export default VueJSModal
