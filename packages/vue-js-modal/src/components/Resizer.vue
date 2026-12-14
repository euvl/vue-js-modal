<template>
  <div @mousedown="start" @touchstart="start">
    <div v-if="resizeEdges.includes('t')" class="vue-modal-top"></div>
    <div v-if="resizeEdges.includes('b')" class="vue-modal-bottom"></div>
    <div v-if="resizeEdges.includes('l')" class="vue-modal-left"></div>
    <div v-if="resizeEdges.includes('r')" class="vue-modal-right"></div>
    <div v-if="resizeEdges.includes('tr')" class="vue-modal-topRight"></div>
    <div v-if="resizeEdges.includes('tl')" class="vue-modal-topLeft"></div>
    <div
      v-if="resizeEdges.includes('br')"
      :id="resizeIndicator ? 'vue-modal-triangle' : undefined"
      :class="['vue-modal-bottomRight', { clicked }]"
    ></div>
    <div v-if="resizeEdges.includes('bl')" class="vue-modal-bottomLeft"></div>
  </div>
</template>

<script setup>
/**
 * Resize handles. Reports the new size; the modal renders it.
 */
import { getCurrentInstance, onBeforeUnmount, ref } from 'vue'
import { Dom, Geometry } from '@vue-js-modal/core'

defineOptions({ name: 'VueJsModalResizer' })

const props = defineProps({
  minWidth: { type: Number, default: 0 },
  minHeight: { type: Number, default: 0 },
  maxWidth: { type: Number, default: Number.MAX_SAFE_INTEGER },
  maxHeight: { type: Number, default: Number.MAX_SAFE_INTEGER },
  /** { width, height } of the window without the scrollbar */
  viewport: { type: Object, required: true },
  /** Current size of the modal (px) */
  width: { type: Number, required: true },
  height: { type: Number, required: true },
  resizeIndicator: { type: Boolean, default: true },
  resizeEdges: { type: Array, required: true }
})

const emit = defineEmits(['resize', 'resize-stop'])

const instance = getCurrentInstance()
const clicked = ref(false)

/* Per drag: the handle, the last pointer position and the size so far */
let handle = ''
let pointer = null
let size = null
let stopTracking = null

const modalElement = () => instance.proxy.$el?.parentElement

const start = event => {
  // Left button only (touch events have no button)
  if (event.button > 0) return

  const { clientX, clientY } = Dom.getTouchEvent(event)

  stopTracking?.()
  // First class only: the corner handle also gets "clicked" while active.
  handle = event.target.classList[0] || ''
  pointer = { x: clientX, y: clientY }
  size = { width: props.width, height: props.height }
  clicked.value = true

  stopTracking = Dom.trackPointer({ move: resize, end: stop })

  event.stopPropagation()
  event.preventDefault()
}

const stop = () => {
  stopTracking?.()
  stopTracking = null
  clicked.value = false
  emit('resize-stop', { element: modalElement(), size })
}

const resize = ({ clientX, clientY }) => {
  const element = modalElement()

  if (!element) {
    return
  }

  // Outside the window the pointer counts as on its edge, so resizing
  // carries on (and does not jump when it comes back).
  const next = Geometry.clampPointer({ x: clientX, y: clientY }, props.viewport)

  const resized = Geometry.resizedSize({
    handle,
    pointer: next,
    previousPointer: pointer,
    element: {
      left: element.offsetLeft,
      top: element.offsetTop,
      ...size
    },
    viewport: props.viewport,
    min: { width: props.minWidth, height: props.minHeight },
    max: {
      width: Math.min(props.viewport.width, props.maxWidth),
      height: Math.min(props.viewport.height, props.maxHeight)
    }
  })

  // Growth per dimension, used by the modal to shift itself
  const dimGrowth = {
    width: resized.width - size.width,
    height: resized.height - size.height
  }

  pointer = next
  size = resized

  emit('resize', { element, size: resized, direction: handle, dimGrowth })
}

onBeforeUnmount(() => stopTracking?.())

defineExpose({ clicked })
</script>

<style>
.vue-modal-top,
.vue-modal-bottom,
.vue-modal-left,
.vue-modal-right,
.vue-modal-topRight,
.vue-modal-topLeft,
.vue-modal-bottomLeft,
.vue-modal-bottomRight {
  display: block;
  overflow: hidden;
  position: absolute;
  background: transparent;
  z-index: 9999999;
}
.vue-modal-topRight,
.vue-modal-topLeft,
.vue-modal-bottomLeft,
.vue-modal-bottomRight {
  width: 12px;
  height: 12px;
}
.vue-modal-top {
  right: 12;
  top: 0;
  width: 100%;
  height: 12px;
  cursor: n-resize;
}

.vue-modal-bottom {
  left: 0;
  bottom: 0;
  width: 100%;
  height: 12px;
  cursor: s-resize;
}

.vue-modal-left {
  left: 0;
  top: 0;
  width: 12px;
  height: 100%;
  cursor: w-resize;
}

.vue-modal-right {
  right: 0;
  top: 0;
  width: 12px;
  height: 100%;
  cursor: e-resize;
}

.vue-modal-topRight {
  right: 0;
  top: 0;
  background: transparent;
  cursor: ne-resize;
}
.vue-modal-topLeft {
  left: 0;
  top: 0;
  cursor: nw-resize;
}
.vue-modal-bottomLeft {
  left: 0;
  bottom: 0;
  cursor: sw-resize;
}
.vue-modal-bottomRight {
  right: 0;
  bottom: 0;
  cursor: se-resize;
}

#vue-modal-triangle::after {
  display: block;
  position: absolute;
  content: '';
  background: transparent;
  left: 0;
  top: 0;
  width: 0;
  height: 0;
  border-bottom: 10px solid #ddd;
  border-left: 10px solid transparent;
}

#vue-modal-triangle.clicked::after {
  border-bottom: 10px solid #369be9;
}
</style>
