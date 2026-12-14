import type {
  App,
  Component,
  DefineSetupFnComponent,
  Plugin,
  Slot,
  SlotsType,
  StyleValue,
  VNode
} from 'vue'

export interface VueJSModalOptions {
  /** Global name of the modal component. Default "Modal". */
  componentName?: string
  /** Register the dialog component. */
  dialog?: boolean
  /** Global name of the dialog component. Default "VDialog". */
  dialogComponentName?: string
  /** Register the drawer component. */
  drawer?: boolean
  /** Global name of the drawer component. Default "VDrawer". */
  drawerComponentName?: string
  /** Modal props applied to every dynamic modal. */
  dynamicDefaults?: DynamicModalProps
}

/** Payload of before-open / opened / before-close / closed / resize. */
export interface ModalEvent {
  /** The modal's name; undefined for an unnamed (v-model) modal. */
  name: string | undefined
  ref: HTMLElement | null
  state?: 'before-open' | 'opened' | 'before-close' | 'closed'
  params?: unknown
  /** before-open / before-close only: stop the modal from opening/closing. */
  cancel?: () => void
  /** resize only */
  size?: { width: number; height: number }
}

export type ModalSlots = Record<string, Slot | VNode | VNode[]>

/** The props a component takes. */
type PropsOf<C> = C extends new (...args: any) => { $props: infer P }
  ? P
  : C extends (props: infer P, ...args: any) => any
    ? P
    : Record<string, any>

/** The value a component emits with "close": emit('close', value). */
export type CloseValueOf<C> =
  NonNullable<PropsOf<C> extends { onClose?: infer F } ? F : never> extends (
    value: infer R,
    ...args: any[]
  ) => any
    ? R
    : unknown

/** Props for open(): the component's own, without the close listener open() adds. */
export type OpenProps<C> = Omit<PropsOf<C>, 'onClose'>

/** What open() returns: await it for the value the modal was closed with. */
export interface ModalHandle<R = unknown> extends Promise<R | undefined> {
  /** The dynamic modal's name, for hide(), isOpen() and so on. */
  readonly name: string
  /** Close the modal; the promise resolves with value. */
  close(value?: R): void
}

export interface ModalApi {
  /**
   * Show the modals with this name (a <Modal>, a <VDialog>). Resolves with
   * what the first is closed with: hide(name, value), handle.close(value)
   * or a dialog button's value; undefined when none could open or it was
   * dismissed. R is inferred from the dialog buttons' values.
   */
  open<R = unknown>(
    name: string,
    params?: DialogParams<R> & Record<string, unknown>
  ): ModalHandle<R>
  /**
   * Show a component in a modal. Resolves with what it is closed with:
   * emit('close', value) in the component, handle.close(value) or
   * hide(name, value); undefined for Escape, an overlay click or hideAll().
   */
  open<C extends Component>(
    component: C,
    ...args: {} extends OpenProps<C>
      ? [props?: OpenProps<C>, modalProps?: DynamicModalProps]
      : [props: OpenProps<C>, modalProps?: DynamicModalProps]
  ): ModalHandle<CloseValueOf<C>>
  show(name: string, params?: unknown): void
  show(
    component: Component,
    componentProps?: Record<string, any>,
    modalProps?: DynamicModalProps,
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

/** A size: pixels as a number or "300px" / "300", a "50%" of the window, or "auto". */
export type ModalSize = number | `${number}` | `${number}px` | `${number}%` | 'auto'

/** A resize handle: right, bottom-right, bottom, ... top-right. */
export type ResizeEdge = 'r' | 'br' | 'b' | 'bl' | 'l' | 'tl' | 't' | 'tr'

export interface ModalProps {
  /** Opens/closes it with $modal.show(name) / $modal.hide(name). */
  name?: string
  /** v-model: whether the modal is open. */
  modelValue?: boolean
  /** Where it renders: a CSS selector (default "body"), or false for in place. */
  teleport?: string | boolean
  resizable?: boolean
  /** Default: all eight. */
  resizeEdges?: ResizeEdge[]
  /** Keep the modal centered while resizing. Default true. */
  centerResize?: boolean
  /** Show the corner resize indicator. Default true. */
  resizeIndicator?: boolean
  /** Fit the window when it is smaller than the modal. */
  adaptive?: boolean
  /** true, or a selector for the drag handle inside the modal. */
  draggable?: boolean | string
  /** With height "auto": scroll the page when the modal is taller than the window. */
  scrollable?: boolean
  focusTrap?: boolean
  /** Reset size and position each time it opens. */
  reset?: boolean
  overlayTransition?: string
  transition?: string
  /** Close on an overlay click. Default true. */
  clickToClose?: boolean
  /** Default "close" when clickToClose is true, otherwise "none". */
  escape?: EscapeStrategy
  /** Classes of the modal box. */
  classes?: string | string[]
  /** Styles of the modal box. */
  styles?: StyleValue
  minWidth?: number
  minHeight?: number
  maxWidth?: number
  maxHeight?: number
  /** Default 600. */
  width?: ModalSize
  /** Default 300. */
  height?: ModalSize
  /** Horizontal position, 0 (left) to 1 (right). Default 0.5. */
  shiftX?: number
  /** Vertical position, 0 (top) to 1 (bottom). Default 0.5. */
  shiftY?: number
}

/**
 * Props of a dynamic modal: modal props, plus attributes such as class.
 * With `drawer`, it opens in a drawer: true (right side) or the side.
 */
export type DynamicModalProps = ModalProps &
  Partial<Pick<DrawerProps, 'size' | 'lockScroll'>> & {
    drawer?: boolean | DrawerSide
  } & Record<string, any>

export type ModalEmits = {
  'update:modelValue': (value: boolean) => void
  'before-open': (event: ModalEvent) => void
  opened: (event: ModalEvent) => void
  'before-close': (event: ModalEvent) => void
  closed: (event: ModalEvent) => void
  resize: (event: ModalEvent) => void
}

/** What a template ref on <modal> gives. */
export interface ModalExposed {
  /** Open (true) or close (false) it; params reach the events. */
  toggle(open: boolean, params?: unknown): void
  readonly isOpen: boolean
}

type ModalBase = DefineSetupFnComponent<
  ModalProps,
  ModalEmits,
  SlotsType<{ default?: () => VNode[] }>
>

/** The modal component, for local registration. */
export declare const Modal: new (
  ...args: ConstructorParameters<ModalBase>
) => InstanceType<ModalBase> & ModalExposed

/** What a dialog button's handler gets as its third argument. */
export interface DialogButtonContext<R = unknown> {
  source: 'click'
  /** Close the dialog; $modal.open(name) resolves with value. */
  close(value?: R): void
}

export interface DialogButton<R = unknown> {
  title: string
  /** Replaces the default "vue-dialog-button" class. */
  class?: string
  /** Without a handler, the button closes the dialog with this value. */
  value?: R
  /** Called instead of closing; close with context.close(value). */
  handler?: (
    index: number,
    event: MouseEvent,
    context: DialogButtonContext<R>
  ) => void
}

/** The params of $modal.show(name, params) / $modal.open(name, params). */
export interface DialogParams<R = unknown> {
  title?: string
  text?: string
  buttons?: DialogButton<R>[]
  /** A component to render instead of text, with its props. */
  component?: Component
  props?: Record<string, unknown>
  /** Added to the dialog box's classes. */
  class?: string
}

export interface DialogProps {
  /** Name for $modal.show(name, params). Default "dialog", none with v-model. */
  name?: string
  /** v-model: whether the dialog is open. */
  modelValue?: boolean
  /** Content when written in the template; show()/open() params win. */
  title?: string
  text?: string
  buttons?: DialogButton[]
  width?: ModalSize
  clickToClose?: boolean
  transition?: string
  /** Render title, text and button titles as HTML. Default true. */
  html?: boolean
}

export type DialogEmits = {
  'update:modelValue': (value: boolean) => void
  'before-opened': (event: ModalEvent) => void
  opened: (event: ModalEvent) => void
  'before-closed': (event: ModalEvent) => void
  closed: (event: ModalEvent) => void
}

/** The dialog component, for local registration. */
export declare const Dialog: DefineSetupFnComponent<DialogProps, DialogEmits>
/** The edge of the window a drawer slides in from. */
export type DrawerSide = 'left' | 'right' | 'top' | 'bottom'

/**
 * Props of <VDrawer>: the modal's, except those that place it, which the
 * side decides.
 */
export interface DrawerProps
  extends Omit<
    ModalProps,
    | 'width'
    | 'height'
    | 'shiftX'
    | 'shiftY'
    | 'adaptive'
    | 'draggable'
    | 'reset'
    | 'resizeEdges'
    | 'centerResize'
    | 'resizeIndicator'
  > {
  /** Default "right". */
  side?: DrawerSide
  /**
   * Width on the left/right (default 320), height on the top/bottom
   * (default "auto").
   */
  size?: ModalSize
  /** Drag the edge facing the page to resize it (not with size "auto"). */
  resizable?: boolean
  /** Stop the page from scrolling while open. Default true. */
  lockScroll?: boolean
  /** Default true. */
  focusTrap?: boolean
}

type DrawerBase = DefineSetupFnComponent<
  DrawerProps,
  ModalEmits,
  SlotsType<{ default?: () => VNode[] }>
>

/** The drawer component, for local registration. */
export declare const Drawer: new (
  ...args: ConstructorParameters<DrawerBase>
) => InstanceType<DrawerBase> & ModalExposed

/** Package version. */
export declare const version: string

declare module 'vue' {
  interface ComponentCustomProperties {
    $modal: ModalApi
  }
  interface GlobalComponents {
    Modal: typeof Modal
    VDialog: typeof Dialog
    VDrawer: typeof Drawer
  }
}

export default VueJSModal
