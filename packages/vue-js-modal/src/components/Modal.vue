<template>
  <Teleport
    v-if="visible"
    :to="typeof teleport === 'string' ? teleport : 'body'"
    :disabled="teleport === false"
  >
    <div v-bind="containerAttrs($attrs)" :class="containerClass">
      <transition
        :name="overlayTransition || DEFAULT_TRANSITION"
        @before-enter="overlayState = TransitionState.Entering"
        @after-enter="overlayState = TransitionState.Enter"
        @before-leave="overlayState = TransitionState.Leaving"
        @after-leave="overlayState = TransitionState.Leave"
      >
        <div
          v-if="visibility.overlay"
          class="vm--overlay"
          :data-modal="name"
          @click.self.stop="onOverlayClick"
        >
          <div class="vm--top-right-slot">
            <slot name="top-right" />
          </div>
        </div>
      </transition>
      <transition
        :name="transition || DEFAULT_TRANSITION"
        @before-enter="modalState = TransitionState.Entering"
        @after-enter="afterModalEnter"
        @before-leave="beforeModalLeave"
        @after-leave="modalState = TransitionState.Leave"
      >
        <div
          v-if="visibility.modal"
          ref="dialog"
          :class="['vm--modal', classes]"
          :style="modalStyle"
          v-bind="dialogAttrs($attrs)"
          role="dialog"
          aria-modal="true"
          tabindex="-1"
        >
          <slot />
          <Resizer
            v-if="resizable && !isAutoHeight && !isAutoWidth"
            :min-width="minWidth"
            :min-height="minHeight"
            :max-width="maxWidth"
            :max-height="maxHeight"
            :viewport="viewport"
            :width="trueModalWidth"
            :height="trueModalHeight"
            :resize-indicator="resizeIndicator"
            :resize-edges="resizeEdges"
            @resize="onModalResize"
          />
        </div>
      </transition>
    </div>
  </Teleport>
</template>

<script>
import { Size } from '@vue-js-modal/core'

/*
 * Transition states drive the modal's lifecycle: it is closed (and its
 * container removed) only once both leave transitions have ended. A
 * transition name is always set so the hooks always run.
 */
const DEFAULT_TRANSITION = 'vm-transition--default'

const TransitionState = {
  Enter: 'enter',
  Entering: 'entering',
  Leave: 'leave',
  Leaving: 'leaving'
}

const RESIZE_EDGES = ['r', 'br', 'b', 'bl', 'l', 'tl', 't', 'tr']

/*
 * Attributes name the dialog element when they label it, so screen readers
 * announce them; everything else (class, data-*, ...) goes on the container.
 */
const DIALOG_ATTRS = ['aria-label', 'aria-labelledby', 'aria-describedby']
const dialogAttrs = attrs =>
  Object.fromEntries(
    Object.entries(attrs).filter(([key]) => DIALOG_ATTRS.includes(key))
  )
const containerAttrs = attrs =>
  Object.fromEntries(
    Object.entries(attrs).filter(([key]) => !DIALOG_ATTRS.includes(key))
  )

/* Shared prop definitions */
const isSize = value => value === 'auto' || Size.isValid(value)
const fractionProp = {
  type: Number,
  default: 0.5,
  validator: value => value >= 0 && value <= 1
}
const nonNegativeProp = {
  type: Number,
  default: 0,
  validator: value => value >= 0
}
</script>

<script setup>
import {
  computed,
  inject,
  nextTick,
  onBeforeMount,
  onBeforeUnmount,
  onMounted,
  reactive,
  ref,
  useTemplateRef,
  watch
} from 'vue'
import {
  Dom,
  Geometry,
  ModalStack,
  ScrollLock,
  FocusTrap,
  EscapeStrategy
} from '@vue-js-modal/core'
import Resizer from './Resizer.vue'
import { ModalRegistryKey } from '../keys'
import { useViewport } from '../composables/useViewport'
import { useDraggable } from '../composables/useDraggable'

// Attributes go on the container (the root is a <Teleport>)
defineOptions({ name: 'VueJsModal', inheritAttrs: false })

const props = defineProps({
  /** Opens/closes it with $modal.show(name) / $modal.hide(name) */
  name: { type: String, default: undefined },
  /** v-model: whether the modal is open */
  modelValue: { type: Boolean, default: undefined },
  /**
   * Where the modal renders: a CSS selector (default "body"), so parents
   * with transform, filter or overflow do not clip or misplace it. false
   * renders it in place.
   */
  teleport: { type: [String, Boolean], default: 'body' },
  resizable: { type: Boolean, default: false },
  resizeEdges: {
    type: Array,
    default: () => RESIZE_EDGES,
    validator: edges => edges.every(edge => RESIZE_EDGES.includes(edge))
  },
  centerResize: { type: Boolean, default: true },
  resizeIndicator: { type: Boolean, default: true },
  adaptive: { type: Boolean, default: false },
  /** true, or a selector for the drag handle inside the modal */
  draggable: { type: [Boolean, String], default: false },
  scrollable: { type: Boolean, default: false },
  focusTrap: { type: Boolean, default: false },
  reset: { type: Boolean, default: false },
  overlayTransition: { type: String, default: 'vm-transition--overlay' },
  transition: { type: String, default: 'vm-transition--modal' },
  clickToClose: { type: Boolean, default: true },
  /**
   * Escape key strategy: "close", "none" or "pass" (see EscapeStrategy).
   * Defaults to "close" when clickToClose is true, otherwise "none".
   */
  escape: {
    type: String,
    default: undefined,
    validator: value => Object.values(EscapeStrategy).includes(value)
  },
  classes: { type: [String, Array], default: () => [] },
  styles: { type: [String, Array, Object], default: null },
  minWidth: nonNegativeProp,
  minHeight: nonNegativeProp,
  maxWidth: { type: Number, default: Number.MAX_SAFE_INTEGER },
  maxHeight: { type: Number, default: Number.MAX_SAFE_INTEGER },
  width: { type: [Number, String], default: 600, validator: isSize },
  height: { type: [Number, String], default: 300, validator: isSize },
  shiftX: fractionProp,
  shiftY: fractionProp
})

const emit = defineEmits([
  'update:modelValue',
  'before-open',
  'opened',
  'before-close',
  'closed',
  'resize'
])

const registry = inject(ModalRegistryKey, null)
const dialog = useTemplateRef('dialog')

/* The container is rendered (true until both leave transitions end) */
const visible = ref(false)
/* Requested state: flips as soon as an open/close is accepted */
const isOpen = ref(false)
const visibility = reactive({ modal: false, overlay: false })
const overlayState = ref(null)
const modalState = ref(null)

const shiftLeft = ref(0)
const shiftTop = ref(0)
const modal = reactive({
  width: 0,
  widthType: 'px',
  height: 0,
  heightType: 'px',
  renderedWidth: 0,
  renderedHeight: 0
})

const viewport = useViewport(() => ensureShiftInWindowBounds())

/* ---------------------------------------------------------------- geometry */

const escapeStrategy = computed(
  () =>
    props.escape ??
    (props.clickToClose ? EscapeStrategy.Close : EscapeStrategy.None)
)
const isAutoHeight = computed(() => modal.heightType === 'auto')
const isAutoWidth = computed(() => modal.widthType === 'auto')
const shift = computed(() => ({ left: shiftLeft.value, top: shiftTop.value }))
const pivot = computed(() => ({ x: props.shiftX, y: props.shiftY }))

/** Pixel width (resolves %, fits the window when adaptive) */
const trueModalWidth = computed(() =>
  Geometry.modalWidth({
    width: { value: modal.width, type: modal.widthType },
    renderedWidth: modal.renderedWidth,
    viewport,
    adaptive: props.adaptive,
    minWidth: props.minWidth,
    maxWidth: props.maxWidth
  })
)

/** Pixel height; the measured height when height is "auto" */
const trueModalHeight = computed(() =>
  Geometry.modalHeight({
    height: { value: modal.height, type: modal.heightType },
    renderedHeight: modal.renderedHeight,
    viewport,
    adaptive: props.adaptive,
    minHeight: props.minHeight,
    maxHeight: props.maxHeight
  })
)

/** Position (px) from the pivot, drag/resize shift, window and modal size */
const position = computed(() =>
  Geometry.modalPosition({
    viewport,
    width: trueModalWidth.value,
    height: trueModalHeight.value,
    isAutoHeight: isAutoHeight.value,
    isAutoWidth: isAutoWidth.value,
    shift: shift.value,
    pivot: pivot.value
  })
)

const containerClass = computed(() => [
  'vm--container',
  props.scrollable && isAutoHeight.value && 'scrollable'
])

const px = value => (value === undefined ? undefined : value + 'px')

const modalStyle = computed(() => [
  typeof props.styles === 'string'
    ? Dom.stringStylesToObject(props.styles)
    : props.styles,
  {
    top: px(position.value.top),
    left: px(position.value.left),
    // .vm--modal is a relative block: plain "auto" would stretch it.
    width: isAutoWidth.value ? 'fit-content' : px(trueModalWidth.value),
    height: isAutoHeight.value ? 'auto' : px(trueModalHeight.value),
    maxHeight: isAutoHeight.value
      ? Geometry.autoMaxHeight({
          viewport,
          adaptive: props.adaptive,
          minHeight: props.minHeight,
          scrollable: props.scrollable
        })
      : undefined
  }
])

const setInitialSize = () => {
  const width = Size.parse(props.width)
  const height = Size.parse(props.height)

  modal.width = width.value
  modal.widthType = width.type
  modal.height = height.value
  modal.heightType = height.type
}

const ensureShiftInWindowBounds = () => {
  const { left, top } = Geometry.clampShift({
    viewport,
    width: trueModalWidth.value,
    height: trueModalHeight.value,
    shift: shift.value,
    pivot: pivot.value
  })

  shiftLeft.value = left
  shiftTop.value = top
}

/* -------------------------------------------------------------- open/close */

const createModalEvent = (properties = {}) => ({
  name: props.name,
  ref: dialog.value || null,
  ...properties
})

/** Emits a before-* event; false when a listener called event.cancel() */
const emitCancellable = (eventName, params) => {
  let cancelled = false

  emit(
    eventName,
    createModalEvent({
      state: eventName,
      params,
      cancel: () => {
        cancelled = true
      }
    })
  )

  return !cancelled
}

/* Escape handling and scroll locking (see @vue-js-modal/core ModalStack) */
const stackEntry = {
  escape: () => escapeStrategy.value,
  close: () => toggle(false)
}

let previouslyFocused = null

/** Into the modal: its [autofocus] element, else the modal box itself */
const focusInto = element => {
  if (element.contains(document.activeElement)) {
    return
  }

  const target = element.querySelector('[autofocus]') || element
  target.focus({ preventScroll: true })
}

/** Focus is in this modal, or nowhere: closing it should hand focus back. */
const holdsFocus = () => {
  const active = document.activeElement
  return !active || active === document.body || !!dialog.value?.contains(active)
}

const restoreFocus = () => {
  const element = previouslyFocused
  previouslyFocused = null

  if (
    element &&
    element !== document.body &&
    typeof element.focus === 'function' &&
    document.body.contains(element)
  ) {
    element.focus()
  }
}

const open = params => {
  if (props.reset) {
    setInitialSize()
    shiftLeft.value = 0
    shiftTop.value = 0
  }

  if (!emitCancellable('before-open', params)) {
    return
  }

  if (props.scrollable) {
    ScrollLock.lock(stackEntry)
  }

  isOpen.value = true
  ModalStack.push(stackEntry)

  // Handed back on close. Blur until the modal renders and takes focus, so
  // key events don't go to the page.
  previouslyFocused = document.activeElement
  Dom.blurActiveElement()

  visible.value = true
  // A tick later, so the transitions run "enter", not "appear".
  nextTick(() => {
    // Closed again in the same tick: close() already finished up.
    if (isOpen.value) {
      visibility.overlay = true
      visibility.modal = true
    }
  })
}

/* What the modal was closed with; the "closed" event carries it */
let closeParams

/* $modal.open(name): resolved with closeParams once it has closed */
const closeWaiters = new Set()

const settleWaiters = value => {
  const waiters = [...closeWaiters]
  closeWaiters.clear()
  waiters.forEach(resolve => resolve(value))
}

const finishClose = () => {
  if (!visible.value) {
    return
  }

  visible.value = false
  emit('closed', createModalEvent({ state: 'closed', params: closeParams }))
  settleWaiters(closeParams)
}

const close = params => {
  if (!emitCancellable('before-close', params)) {
    return
  }

  closeParams = params
  isOpen.value = false

  // Back to what had focus before opening, unless focus moved on elsewhere.
  if (holdsFocus()) {
    restoreFocus()
  } else {
    previouslyFocused = null
  }
  ScrollLock.unlock(stackEntry)
  ModalStack.remove(stackEntry)

  visibility.overlay = false
  visibility.modal = false

  const rendered =
    modalState.value !== null && modalState.value !== TransitionState.Leave

  // Closed before the enter transition rendered anything (show + hide in
  // one tick): no transition hooks will run, so finish now.
  if (!rendered) {
    finishClose()
  }
}

const toggle = (opening, params) => {
  if (isOpen.value !== opening) {
    if (opening) {
      open(params)
    } else {
      close(params)
    }
  }

  // Keeps v-model in step, including when before-open/close cancelled
  if (props.modelValue !== undefined && props.modelValue !== isOpen.value) {
    emit('update:modelValue', isOpen.value)
  }
}

watch(
  () => props.modelValue,
  value => value !== undefined && toggle(value)
)

/* Closed once both leave transitions are done and nothing re-opened it */
const isClosed = computed(
  () =>
    !isOpen.value &&
    overlayState.value === TransitionState.Leave &&
    modalState.value === TransitionState.Leave
)

watch(isClosed, closed => closed && finishClose())

/* ------------------------------------------------------------ interaction */

const trap = new FocusTrap()

const afterModalEnter = () => {
  modalState.value = TransitionState.Enter

  if (props.focusTrap) {
    trap.enable(dialog.value)
  }

  emit('opened', createModalEvent({ state: 'opened' }))
}

const beforeModalLeave = () => {
  modalState.value = TransitionState.Leaving

  trap.disable()
}

const onOverlayClick = () => {
  if (props.clickToClose) {
    toggle(false)
  }
}

/* Draggable while fully open; toggling the prop takes effect at once */
// Listens on the whole modal; with a selector, only presses inside a
// matching element start a drag, so a handle rendered later works too.
const dragHandle = computed(() =>
  props.draggable && modalState.value === TransitionState.Enter
    ? dialog.value
    : null
)

const isDragHandle = event => {
  if (props.draggable === true) {
    return true
  }

  const handle = event.target.closest?.(props.draggable)
  return !!handle && dialog.value.contains(handle)
}

useDraggable(dragHandle, {
  accepts: isDragHandle,
  start: () => shift.value,
  move({ left, top }) {
    shiftLeft.value = left
    shiftTop.value = top
  },
  end: ensureShiftInWindowBounds
})

const onModalResize = event => {
  // Only what the handle changes becomes px; a % or full-height side stays.
  const axes = Geometry.resizedAxes(event.direction)

  if (axes.width) {
    modal.widthType = 'px'
    modal.width = event.size.width
  }
  if (axes.height) {
    modal.heightType = 'px'
    modal.height = event.size.height
  }

  // Keep the edges opposite to the dragged handle in place
  if (!props.centerResize) {
    const { left, top } = Geometry.resizeShift({
      handle: event.direction,
      growth: event.dimGrowth,
      shift: shift.value,
      pivot: pivot.value
    })

    shiftLeft.value = left
    shiftTop.value = top
  }

  emit('resize', createModalEvent({ size: event.size }))
}

/* Measures the rendered size ("auto" sizes and positioning need it) */
let resizeObserver = null

onMounted(() => {
  resizeObserver = Dom.createResizeObserver(([entry]) => {
    if (!entry) {
      return
    }

    // Border box: .vm--modal is box-sizing: border-box, and positioning
    // needs the full size. contentRect would leave out padding.
    const [box] = entry.borderBoxSize || []
    const element = entry.target

    modal.renderedHeight = box
      ? box.blockSize
      : element.offsetHeight || entry.contentRect.height
    modal.renderedWidth = box
      ? box.inlineSize
      : element.offsetWidth || entry.contentRect.width
  })
})

// The element itself, not a ref read later: Vue clears template refs before
// leave transitions, and a destroyed modal has none (#815).
watch(
  dialog,
  (element, previous) => {
    if (previous) resizeObserver?.unobserve(previous)
    if (element) resizeObserver?.observe(element)
    // Rendered on open: move focus in, so keys and screen readers follow.
    if (element && isOpen.value) focusInto(element)
  },
  { flush: 'post' }
)

/* -------------------------------------------------------------- lifecycle */

// Prop changes after mount resize the modal (otherwise sizes are only read
// on create and, with reset, on open).
watch(() => [props.width, props.height], setInitialSize)
setInitialSize()

const handle = {
  toggle,
  get isOpen() {
    return isOpen.value
  },
  /** Resolves with what it is closed with; undefined if it is removed */
  whenClosed: () => new Promise(resolve => closeWaiters.add(resolve))
}

const register = name => name !== undefined && registry?.add(name, handle)
const unregister = name => name !== undefined && registry?.remove(name, handle)

watch(
  () => props.name,
  (name, previous) => {
    unregister(previous)
    register(name)
  }
)

onBeforeMount(() => {
  register(props.name)

  if (props.scrollable && !isAutoHeight.value) {
    console.warn(
      `Modal "${props.name}" has scrollable flag set to true ` +
        `but height is not "auto" (${props.height})`
    )
  }
})

onMounted(() => {
  if (props.modelValue) {
    toggle(true)
  }
})

onBeforeUnmount(() => {
  // Removed while open (v-if, a route change): hand focus back all the same
  trap.disable()
  if (isOpen.value && holdsFocus()) {
    restoreFocus()
  }

  unregister(props.name)
  settleWaiters(undefined)
  ModalStack.remove(stackEntry)
  ScrollLock.unlock(stackEntry)
  resizeObserver?.disconnect()
  resizeObserver = null
})

defineExpose({ toggle, isOpen })
</script>

<style>
.vm--dragging,
.vm--dragging * {
  user-select: none;
}

.vm--block-scroll {
  overflow: hidden;
  width: 100vw;
}

.vm--container {
  position: fixed;
  box-sizing: border-box;
  left: 0;
  top: 0;
  width: 100%;
  height: 100vh;
  z-index: 999;
}

.vm--overlay {
  position: fixed;
  box-sizing: border-box;
  left: 0;
  top: 0;
  width: 100%;
  height: 100vh;
  background: rgba(0, 0, 0, 0.2);
  /* z-index: 999; */
  opacity: 1;
}

.vm--container.scrollable {
  height: 100%;
  min-height: 100vh;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
}

.vm--modal {
  position: relative;
  /* Focused on open (tabindex="-1") so focus is inside; no ring on the box */
  outline: none;
  overflow: hidden;
  box-sizing: border-box;

  background-color: white;
  border-radius: 3px;
  box-shadow: 0 20px 60px -2px rgba(27, 33, 58, 0.4);
}

.vm--container.scrollable .vm--modal {
  margin-bottom: 2px;
}

.vm--top-right-slot {
  display: block;
  position: absolute;
  right: 0;
  top: 0;
}

/* Fades with the modal (400ms) instead of vanishing ahead of it (#738) */
.vm-transition--overlay-enter-active,
.vm-transition--overlay-leave-active {
  transition: opacity 300ms;
}

.vm-transition--overlay-enter-from,
.vm-transition--overlay-leave-to {
  opacity: 0;
}

.vm-transition--modal-enter-active,
.vm-transition--modal-leave-active {
  transition: all 400ms;
}

.vm-transition--modal-enter-from,
.vm-transition--modal-leave-to {
  opacity: 0;
  transform: translateY(-20px);
}

.vm-transition--default-enter-active,
.vm-transition--default-leave-active {
  transition: all 2ms;
}

.vm-transition--default-enter-from,
.vm-transition--default-leave-to {
  opacity: 0;
}
</style>
