<template>
  <div v-if="visible" :class="containerClass">
    <transition
      :name="guaranteedOverlayTransition"
      @before-enter="beforeOverlayTransitionEnter"
      @after-enter="afterOverlayTransitionEnter"
      @before-leave="beforeOverlayTransitionLeave"
      @after-leave="afterOverlayTransitionLeave"
    >
      <div
        v-if="visibility.overlay"
        class="vm--overlay"
        :data-modal="name"
        :aria-expanded="visibility.overlay.toString()"
        @click.self.stop="onOverlayClick"
      >
        <div class="vm--top-right-slot">
          <slot name="top-right" />
        </div>
      </div>
    </transition>
    <transition
      :name="guaranteedModalTransition"
      @before-enter="beforeModalTransitionEnter"
      @after-enter="afterModalTransitionEnter"
      @before-leave="beforeModalTransitionLeave"
      @after-leave="afterModalTransitionLeave"
    >
      <div
        v-if="visibility.modal"
        ref="modal"
        :aria-expanded="visibility.modal.toString()"
        :class="modalClass"
        :style="modalStyle"
        role="dialog"
        aria-modal="true"
      >
        <slot />
        <resizer
          v-if="resizable && !isAutoHeight && !isAutoWidth"
          :min-width="minWidth"
          :min-height="minHeight"
          :max-width="maxWidth"
          :max-height="maxHeight"
          :viewport-height="viewportHeight"
          :viewport-width="viewportWidth"
          :resize-indicator="resizeIndicator"
          :resize-edges="resizeEdges"
          @resize="onModalResize"
        />
      </div>
    </transition>
  </div>
</template>
<script>
import Resizer from './Resizer.vue'
import {
  isInput,
  getTouchEvent,
  blurActiveElement,
  windowWidthWithoutScrollbar,
  stringStylesToObject,
  parseNumber,
  validateNumber,
  createResizeObserver,
  FocusTrap,
  pushOpenModal,
  removeOpenModal,
  findTopModal,
  EscapeStrategy,
  lockScroll,
  unlockScroll,
  modalWidth,
  modalHeight,
  modalPosition,
  autoMaxHeight,
  clampShift,
  resizeShift
} from '@vue-js-modal/core'
import { ModalRegistryKey } from '../keys'

const defaultTransition = 'vm-transition--default'
const DRAGGING_CLASS = 'vm--dragging'
/** keyup events that already closed (or were swallowed by) a modal */
const handledEscapes = new WeakSet()

const TransitionState = {
  Enter: 'enter',
  Entering: 'entering',
  Leave: 'leave',
  Leaving: 'leavng'
}

export default {
  name: 'VueJsModal',
  components: {
    Resizer
  },
  inject: {
    registry: { from: ModalRegistryKey, default: null }
  },
  props: {
    name: {
      required: true,
      type: String
    },
    resizable: {
      type: Boolean,
      default: false
    },
    resizeEdges: {
      default: () => ['r', 'br', 'b', 'bl', 'l', 'tl', 't', 'tr'],
      validator: val =>
        ['r', 'br', 'b', 'bl', 'l', 'tl', 't', 'tr'].filter(
          value => val.indexOf(value) !== -1
        ).length === val.length,
      type: Array
    },
    centerResize: {
      type: Boolean,
      default: true
    },
    resizeIndicator: {
      type: Boolean,
      default: true
    },
    adaptive: {
      type: Boolean,
      default: false
    },
    draggable: {
      type: [Boolean, String],
      default: false
    },
    scrollable: {
      type: Boolean,
      default: false
    },
    focusTrap: {
      type: Boolean,
      default: false
    },
    reset: {
      type: Boolean,
      default: false
    },
    overlayTransition: {
      type: String,
      default: 'vm-transition--overlay'
    },
    transition: {
      type: String,
      default: 'vm-transition--modal'
    },
    clickToClose: {
      type: Boolean,
      default: true
    },
    /**
     * Escape key strategy: "close", "none" or "pass" (see EscapeStrategy).
     * Defaults to "close" when clickToClose is true, otherwise "none".
     */
    escape: {
      type: String,
      default: undefined,
      validator: value => Object.values(EscapeStrategy).includes(value)
    },
    classes: {
      type: [String, Array],
      default: () => []
    },
    styles: {
      type: [String, Array, Object],
      default: null
    },
    minWidth: {
      type: Number,
      default: 0,
      validator(value) {
        return value >= 0
      }
    },
    minHeight: {
      type: Number,
      default: 0,
      validator(value) {
        return value >= 0
      }
    },
    maxWidth: {
      type: Number,
      default: Number.MAX_SAFE_INTEGER
    },
    maxHeight: {
      type: Number,
      default: Number.MAX_SAFE_INTEGER
    },
    width: {
      type: [Number, String],
      default: 600,
      validator(value) {
        return value === 'auto' || validateNumber(value)
      }
    },
    height: {
      type: [Number, String],
      default: 300,
      validator(value) {
        return value === 'auto' || validateNumber(value)
      }
    },
    shiftX: {
      type: Number,
      default: 0.5,
      validator(value) {
        return value >= 0 && value <= 1
      }
    },
    shiftY: {
      type: Number,
      default: 0.5,
      validator(value) {
        return value >= 0 && value <= 1
      }
    }
  },
  emits: ['before-open', 'opened', 'before-close', 'closed', 'resize'],
  data() {
    return {
      /* Whether the container is rendered (true until leave transitions end) */
      visible: false,
      /* Requested state: flips as soon as an open/close is accepted */
      isOpen: false,

      visibility: {
        modal: false,
        overlay: false
      },

      overlayTransitionState: null,
      modalTransitionState: null,

      shiftLeft: 0,
      shiftTop: 0,

      modal: {
        width: 0,
        widthType: 'px',
        height: 0,
        heightType: 'px',
        renderedHeight: 0,
        renderedWidth: 0
      },

      viewportHeight: 0,
      viewportWidth: 0
    }
  },
  computed: {
    escapeStrategy() {
      return (
        this.escape ??
        (this.clickToClose ? EscapeStrategy.Close : EscapeStrategy.None)
      )
    },
    /**
     *  Because modal state is based on transitions - we need to make sure
     * that there is always a transition for overlay/modal
     **/
    guaranteedOverlayTransition() {
      return this.overlayTransition || defaultTransition
    },

    guaranteedModalTransition() {
      return this.transition || defaultTransition
    },

    /**
     * Returns true if height is set to "auto"
     */
    isAutoHeight() {
      return this.modal.heightType === 'auto'
    },
    isAutoWidth() {
      return this.modal.widthType === 'auto'
    },
    viewport() {
      return { width: this.viewportWidth, height: this.viewportHeight }
    },

    shift() {
      return { left: this.shiftLeft, top: this.shiftTop }
    },

    pivot() {
      return { x: this.shiftX, y: this.shiftY }
    },
    /**
     * Modal position (px) from the pivot, drag/resize shift, window size and
     * modal size. See @vue-js-modal/core geometry.
     */
    position() {
      return modalPosition({
        viewport: this.viewport,
        width: this.trueModalWidth,
        height: this.trueModalHeight,
        isAutoHeight: this.isAutoHeight,
        isAutoWidth: this.isAutoWidth,
        shift: this.shift,
        pivot: this.pivot
      })
    },
    /**
     * Pixel width (resolves %, fits the window when adaptive)
     */
    trueModalWidth() {
      return modalWidth({
        width: { value: this.modal.width, type: this.modal.widthType },
        renderedWidth: this.modal.renderedWidth,
        viewport: this.viewport,
        adaptive: this.adaptive,
        minWidth: this.minWidth,
        maxWidth: this.maxWidth
      })
    },
    /**
     * Pixel height (resolves %, fits the window when adaptive). The measured
     * height when height is "auto".
     */
    trueModalHeight() {
      return modalHeight({
        height: { value: this.modal.height, type: this.modal.heightType },
        renderedHeight: this.modal.renderedHeight,
        viewport: this.viewport,
        adaptive: this.adaptive,
        minHeight: this.minHeight,
        maxHeight: this.maxHeight
      })
    },
    /**
     * CSS max-height in "auto" mode: the window when adaptive and not
     * scrollable
     */
    autoMaxHeight() {
      return autoMaxHeight({
        viewport: this.viewport,
        adaptive: this.adaptive,
        minHeight: this.minHeight,
        scrollable: this.scrollable
      })
    },

    containerClass() {
      return [
        'vm--container',
        this.scrollable && this.isAutoHeight && 'scrollable'
      ]
    },

    /**
     * Returns class list for modal itself
     */
    modalClass() {
      return ['vm--modal', this.classes]
    },

    stylesProp() {
      return typeof this.styles === 'string'
        ? stringStylesToObject(this.styles)
        : this.styles
    },
    /**
     * CSS styles for position and size of the modal
     */
    modalStyle() {
      return [
        this.stylesProp,
        {
          top:
            this.position.top === undefined
              ? undefined
              : this.position.top + 'px',
          left:
            this.position.left === undefined
              ? undefined
              : this.position.left + 'px',
          // .vm--modal is a relative block: plain "auto" would stretch it.
          width: this.isAutoWidth ? 'fit-content' : this.trueModalWidth + 'px',
          height: this.isAutoHeight ? 'auto' : this.trueModalHeight + 'px',
          maxHeight: this.isAutoHeight ? this.autoMaxHeight : undefined
        }
      ]
    },

    isComponentReadyToBeDestroyed() {
      return (
        !this.isOpen &&
        this.overlayTransitionState === TransitionState.Leave &&
        this.modalTransitionState === TransitionState.Leave
      )
    }
  },

  watch: {
    name(name, previous) {
      this.registry?.remove(previous, this)
      this.registry?.add(name, this)
    },
    // Prop changes after mount resize the modal (setInitialSize only ran in
    // created and, with reset, on open).
    width() {
      this.setInitialSize()
    },
    height() {
      this.setInitialSize()
    },
    // Toggling draggable (or changing its selector) on an open modal (#741).
    // Listeners are otherwise only set up when the open transition ends.
    draggable() {
      if (this.modalTransitionState === TransitionState.Enter) {
        this.$nextTick(() => this.addDraggableListeners())
      }
    },
    // Both leave transitions are done (and the modal was not re-opened):
    // only now is it closed. Emitting on the modal's own transition cut a
    // longer overlay transition short (dynamic modals are removed on closed).
    isComponentReadyToBeDestroyed(isReady) {
      if (isReady) {
        this.visible = false
        this.$emit('closed', this.createModalEvent({ state: 'closed' }))
      }
    }
  },
  created() {
    this.setInitialSize()
  },
  /**
   * Sets global listeners
   */
  beforeMount() {
    this.registry?.add(this.name, this)

    window.addEventListener('resize', this.onWindowResize)
    window.addEventListener('orientationchange', this.onWindowResize)

    this.onWindowResize()
    /**
     * Making sure that autoHeight is enabled when using "scrollable"
     */
    if (this.scrollable && !this.isAutoHeight) {
      console.warn(
        `Modal "${this.name}" has scrollable flag set to true ` +
          `but height is not "auto" (${this.height})`
      )
    }

    window.addEventListener('keyup', this.onEscapeKeyUp)
  },
  mounted() {
    this.resizeObserver = createResizeObserver(entries => {
      if (entries.length > 0) {
        const [entry] = entries

        // Border box: .vm--modal is box-sizing: border-box, and positioning
        // needs the full size. contentRect would leave out padding.
        const [box] = entry.borderBoxSize || []
        const element = entry.target

        this.modal.renderedHeight = box
          ? box.blockSize
          : element.offsetHeight || entry.contentRect.height
        this.modal.renderedWidth = box
          ? box.inlineSize
          : element.offsetWidth || entry.contentRect.width
      }
    })

    this.trap = new FocusTrap()
  },
  /**
   * Removes global listeners
   */
  beforeUnmount() {
    this.registry?.remove(this.name, this)

    window.removeEventListener('resize', this.onWindowResize)
    window.removeEventListener('orientationchange', this.onWindowResize)

    window.removeEventListener('keyup', this.onEscapeKeyUp)

    removeOpenModal(this)
    unlockScroll(this)

    if (this.removeDraggableListeners) {
      this.removeDraggableListeners()
    }

    if (this.resizeObserver) {
      this.resizeObserver.disconnect()
      this.resizeObserver = null
    }
  },

  methods: {
    startTransitionEnter() {
      this.visibility.overlay = true
      this.visibility.modal = true
    },

    startTransitionLeave() {
      this.visibility.overlay = false
      this.visibility.modal = false
    },

    beforeOverlayTransitionEnter() {
      this.overlayTransitionState = TransitionState.Entering
    },

    afterOverlayTransitionEnter() {
      this.overlayTransitionState = TransitionState.Enter
    },

    beforeOverlayTransitionLeave() {
      this.overlayTransitionState = TransitionState.Leaving
    },

    afterOverlayTransitionLeave() {
      this.overlayTransitionState = TransitionState.Leave
    },

    beforeModalTransitionEnter(el) {
      this.modalTransitionState = TransitionState.Entering
      this.resizeObserver?.observe(el)
    },

    afterModalTransitionEnter() {
      this.modalTransitionState = TransitionState.Enter

      if (this.draggable) {
        this.addDraggableListeners()
      }

      if (this.focusTrap) {
        this.trap.enable(this.$refs.modal)
      }

      const event = this.createModalEvent({
        state: 'opened'
      })

      this.$emit('opened', event)
    },

    // Vue 3 clears template refs before the leave transition: use `el`.
    beforeModalTransitionLeave(el) {
      this.modalTransitionState = TransitionState.Leaving
      this.resizeObserver?.unobserve(el)

      if (this.removeDraggableListeners) {
        this.removeDraggableListeners()
      }

      if (this.trap.enabled()) {
        this.trap.disable()
        this.restoreFocus()
      }
    },

    afterModalTransitionLeave() {
      this.modalTransitionState = TransitionState.Leave
    },

    /**
     * Initializes modal's size & position,
     * if "reset" flag is set to true - this function will be called
     * every time "beforeOpen" is triggered
     */
    setInitialSize() {
      const width = parseNumber(this.width)
      const height = parseNumber(this.height)

      this.modal.width = width.value
      this.modal.widthType = width.type
      this.modal.height = height.value
      this.modal.heightType = height.type
    },

    /**
     * Escape goes to the top-most open modal that does not pass it on, so
     * stacked modals close one at a time.
     */
    onEscapeKeyUp(event) {
      const isEscape = event.key === 'Escape' || event.which === 27

      // Every modal listens on window. Once the top one has closed, the
      // next listener for this same event would see itself on top.
      if (!isEscape || handledEscapes.has(event)) {
        return
      }

      const target = findTopModal(
        modal => modal.escapeStrategy !== EscapeStrategy.Pass
      )

      if (target !== this) {
        return
      }

      handledEscapes.add(event)

      if (this.escapeStrategy === EscapeStrategy.Close) {
        this.toggle(false)
      }
    },

    onWindowResize() {
      this.viewportWidth = windowWidthWithoutScrollbar()
      this.viewportHeight = window.innerHeight

      this.ensureShiftInWindowBounds()
    },
    /**
     * Generates event object
     */
    createModalEvent(properties = {}) {
      return {
        name: this.name,
        ref: this.$refs.modal || null,
        ...properties
      }
    },
    /**
     * Event handler which is triggered on modal resize
     */
    onModalResize(event) {
      this.modal.widthType = 'px'
      this.modal.width = event.size.width

      this.modal.heightType = 'px'
      this.modal.height = event.size.height
      // Keep the edges opposite to the dragged handle in place
      if (!this.centerResize) {
        const { left, top } = resizeShift({
          handle: event.direction,
          growth: event.dimGrowth,
          shift: this.shift,
          pivot: this.pivot
        })

        this.shiftLeft = left
        this.shiftTop = top
      }

      this.$emit(
        'resize',
        this.createModalEvent({
          size: event.size
        })
      )
    },

    open(params) {
      if (this.reset) {
        this.setInitialSize()

        this.shiftLeft = 0
        this.shiftTop = 0
      }

      let cancelEvent = false

      const cancel = () => {
        cancelEvent = true
      }

      const event = this.createModalEvent({
        cancel,
        state: 'before-open',
        params
      })

      this.$emit('before-open', event)

      if (cancelEvent) {
        return
      }

      if (this.scrollable) {
        lockScroll(this)
      }

      this.isOpen = true
      pushOpenModal(this)
      /**
       * Remember what had focus so the focus trap can hand it back on close.
       */
      this.previouslyFocused = document.activeElement
      /**
       * Need to unfocus previously focused element, otherwise
       * all keypress events (ESC press, for example) will trigger on that element.
       */
      blurActiveElement()

      this.visible = true
      /* Making sure that entering tranition uses "enter" sequance instead of "appear" */
      this.$nextTick(() => {
        // Closed again in the same tick: close() already finished up.
        if (this.isOpen) {
          this.startTransitionEnter()
        }
      })
    },

    close(params) {
      let cancelEvent = false

      const cancel = () => {
        cancelEvent = true
      }

      const event = this.createModalEvent({
        cancel,
        state: 'before-close',
        params
      })

      this.$emit('before-close', event)

      if (cancelEvent) {
        return
      }

      this.isOpen = false
      unlockScroll(this)
      removeOpenModal(this)

      const notRendered =
        this.modalTransitionState === null ||
        this.modalTransitionState === TransitionState.Leave

      if (notRendered) {
        // Closed before the enter transition rendered anything (e.g. show +
        // hide in one tick): no transition hooks will run, so finish now.
        this.startTransitionLeave()
        this.visible = false
        if (this.focusTrap) {
          this.restoreFocus()
        }
        this.$emit('closed', this.createModalEvent({ state: 'closed' }))
        return
      }

      this.startTransitionLeave()
    },

    restoreFocus() {
      const element = this.previouslyFocused
      this.previouslyFocused = null

      if (
        element &&
        element !== document.body &&
        typeof element.focus === 'function' &&
        document.body.contains(element)
      ) {
        element.focus()
      }
    },

    toggle(isOpening, params) {
      if (this.isOpen === isOpening) {
        return
      }

      if (isOpening) {
        this.open(params)
      } else {
        this.close(params)
      }
    },

    getDraggableElement() {
      if (this.draggable === true) {
        return this.$refs.modal
      }

      if (typeof this.draggable === 'string') {
        return this.$refs.modal.querySelector(this.draggable)
      }

      return null
    },

    /**
     * Event handler that is triggered when background overlay is clicked
     */
    onOverlayClick() {
      if (this.clickToClose) {
        this.toggle(false)
      }
    },

    addDraggableListeners() {
      const dragger = this.getDraggableElement()

      if (this.removeDraggableListeners) {
        this.removeDraggableListeners()
      }

      if (dragger) {
        let startX = 0
        let startY = 0
        let initialShiftLeft = 0
        let initialShiftTop = 0

        const handleDraggableMousedown = event => {
          let target = event.target

          if (isInput(target)) {
            return
          }

          let { clientX, clientY } = getTouchEvent(event)

          removeDocumentListeners()

          // No text selection while dragging (cleared again on release)
          document.documentElement.classList.add(DRAGGING_CLASS)

          document.addEventListener('mousemove', handleDraggableMousemove)
          // Not passive, so preventDefault() stops the page from scrolling.
          document.addEventListener('touchmove', handleDraggableMousemove, {
            passive: false
          })

          document.addEventListener('mouseup', handleDraggableMouseup)
          document.addEventListener('touchend', handleDraggableMouseup)

          startX = clientX
          startY = clientY

          initialShiftLeft = this.shiftLeft
          initialShiftTop = this.shiftTop
        }

        const handleDraggableMousemove = event => {
          let { clientX, clientY } = getTouchEvent(event)

          this.shiftLeft = initialShiftLeft + clientX - startX
          this.shiftTop = initialShiftTop + clientY - startY

          event.preventDefault()
        }

        // No preventDefault() here: on touch it would cancel the click, so
        // buttons and links inside a draggable modal could not be tapped.
        const handleDraggableMouseup = () => {
          this.ensureShiftInWindowBounds()
          removeDocumentListeners()
        }

        const removeDocumentListeners = () => {
          document.documentElement.classList.remove(DRAGGING_CLASS)

          document.removeEventListener('mousemove', handleDraggableMousemove)
          document.removeEventListener('touchmove', handleDraggableMousemove)

          document.removeEventListener('mouseup', handleDraggableMouseup)
          document.removeEventListener('touchend', handleDraggableMouseup)
        }

        dragger.addEventListener('mousedown', handleDraggableMousedown)
        dragger.addEventListener('touchstart', handleDraggableMousedown, {
          passive: true
        })

        this.removeDraggableListeners = () => {
          removeDocumentListeners()

          dragger.removeEventListener('mousedown', handleDraggableMousedown)
          dragger.removeEventListener('touchstart', handleDraggableMousedown)

          this.removeDraggableListeners = null
        }
      }
    },

    ensureShiftInWindowBounds() {
      const { left, top } = clampShift({
        viewport: this.viewport,
        width: this.trueModalWidth,
        height: this.trueModalHeight,
        shift: this.shift,
        pivot: this.pivot
      })

      this.shiftLeft = left
      this.shiftTop = top
    }
  }
}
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
