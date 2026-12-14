<template>
  <!--
    $attrs first, so the drawer's own placement wins over anything passed
    through (dynamicDefaults such as draggable, for one). Every other modal
    prop and event (v-model, name, escape, clickToClose, teleport, min/max
    sizes, before-open ... closed) reaches <Modal> as it is.
  -->
  <Modal
    ref="modal"
    v-bind="$attrs"
    :width="placement.width"
    :height="placement.height"
    :shift-x="placement.shiftX"
    :shift-y="placement.shiftY"
    :adaptive="true"
    :draggable="false"
    :reset="false"
    :resizable="resizable"
    :resize-edges="[placement.innerEdge]"
    :center-resize="false"
    :resize-indicator="false"
    :focus-trap="focusTrap"
    :classes="['vm--drawer', `vm--drawer-${side}`, classes]"
    :transition="transition || `vm-transition--drawer-${side}`"
  >
    <div class="vm--drawer-body">
      <slot />
    </div>
  </Modal>
</template>

<script>
const SIDES = ['left', 'right', 'top', 'bottom']

/*
 * A drawer is a modal pinned to one side of the window: full height on the
 * left and right, full width on the top and bottom. `size` is the other
 * dimension. The resize handle, when on, is the edge facing the page.
 */
const placements = {
  left: { shiftX: 0, shiftY: 0, innerEdge: 'r', vertical: true },
  right: { shiftX: 1, shiftY: 0, innerEdge: 'l', vertical: true },
  top: { shiftX: 0, shiftY: 0, innerEdge: 'b', vertical: false },
  bottom: { shiftX: 0, shiftY: 1, innerEdge: 't', vertical: false }
}
</script>

<script setup>
import { computed, onBeforeUnmount, useTemplateRef, watch } from 'vue'
import { ScrollLock, Size } from '@vue-js-modal/core'
import Modal from './Modal.vue'

defineOptions({ name: 'VueJsDrawer', inheritAttrs: false })

const props = defineProps({
  /** Which edge of the window it slides in from */
  side: {
    type: String,
    default: 'right',
    validator: side => SIDES.includes(side)
  },
  /**
   * Width of a left/right drawer (default 320), height of a top/bottom one
   * (default "auto": as tall as its content, at most the window).
   */
  size: {
    type: [Number, String],
    default: undefined,
    validator: value => value === 'auto' || Size.isValid(value)
  },
  /** Drag the edge facing the page to resize it (not with size "auto") */
  resizable: { type: Boolean, default: false },
  /** Stop the page behind it from scrolling while it is open */
  lockScroll: { type: Boolean, default: true },
  focusTrap: { type: Boolean, default: true },
  classes: { type: [String, Array], default: () => [] },
  /** Default: a slide from its side, vm-transition--drawer-{side} */
  transition: { type: String, default: undefined }
})

const modal = useTemplateRef('modal')

const placement = computed(() => {
  const { vertical, ...rest } = placements[props.side]

  return vertical
    ? { ...rest, width: props.size ?? 320, height: '100%' }
    : { ...rest, width: '100%', height: props.size ?? 'auto' }
})

const isOpen = computed(() => modal.value?.isOpen ?? false)

/* The page stays put behind it; released on close or when it is removed */
const lockHolder = {}
watch(
  () => isOpen.value && props.lockScroll,
  locked =>
    locked ? ScrollLock.lock(lockHolder) : ScrollLock.unlock(lockHolder)
)
onBeforeUnmount(() => ScrollLock.unlock(lockHolder))

/* Same template ref as <Modal>, so the dynamic modals container can use it */
const toggle = (open, params) => modal.value?.toggle(open, params)

defineExpose({ toggle, isOpen })
</script>

<style>
/* Square, flush with the window edge; the shadow falls on the page side */
.vm--modal.vm--drawer {
  border-radius: 0;
}

.vm--drawer-left {
  box-shadow: 4px 0 24px rgba(27, 33, 58, 0.2);
}

.vm--drawer-right {
  box-shadow: -4px 0 24px rgba(27, 33, 58, 0.2);
}

.vm--drawer-top {
  box-shadow: 0 4px 24px rgba(27, 33, 58, 0.2);
}

.vm--drawer-bottom {
  box-shadow: 0 -4px 24px rgba(27, 33, 58, 0.2);
}

/*
 * The content scrolls, not the drawer, so the resize handle stays on the
 * edge. max-height: inherit picks up the window cap of an "auto" height.
 */
.vm--drawer-body {
  box-sizing: border-box;
  height: 100%;
  max-height: inherit;
  overflow-y: auto;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
}

.vm-transition--drawer-left-enter-active,
.vm-transition--drawer-left-leave-active,
.vm-transition--drawer-right-enter-active,
.vm-transition--drawer-right-leave-active,
.vm-transition--drawer-top-enter-active,
.vm-transition--drawer-top-leave-active,
.vm-transition--drawer-bottom-enter-active,
.vm-transition--drawer-bottom-leave-active {
  transition: transform 300ms cubic-bezier(0.32, 0.72, 0, 1);
}

.vm-transition--drawer-left-enter-from,
.vm-transition--drawer-left-leave-to {
  transform: translateX(-100%);
}

.vm-transition--drawer-right-enter-from,
.vm-transition--drawer-right-leave-to {
  transform: translateX(100%);
}

.vm-transition--drawer-top-enter-from,
.vm-transition--drawer-top-leave-to {
  transform: translateY(-100%);
}

.vm-transition--drawer-bottom-enter-from,
.vm-transition--drawer-bottom-leave-to {
  transform: translateY(100%);
}

@media (prefers-reduced-motion: reduce) {
  .vm--container [class*='vm-transition--drawer-'] {
    transition-duration: 1ms;
  }
}
</style>
