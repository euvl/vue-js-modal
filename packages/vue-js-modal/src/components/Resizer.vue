<template>
  <div>
    <div v-if="resizeEdges.includes('t')" class="vue-modal-top"></div>
    <div v-if="resizeEdges.includes('b')" class="vue-modal-bottom"></div>
    <div v-if="resizeEdges.includes('l')" class="vue-modal-left"></div>
    <div v-if="resizeEdges.includes('r')" class="vue-modal-right"></div>
    <div v-if="resizeEdges.includes('tr')" class="vue-modal-topRight"></div>
    <div v-if="resizeEdges.includes('tl')" class="vue-modal-topLeft"></div>
    <div v-if="resizeEdges.includes('br')" :id="getID" :class="className"></div>
    <div v-if="resizeEdges.includes('bl')" class="vue-modal-bottomLeft"></div>
  </div>
</template>
<script>
import {
  windowWidthWithoutScrollbar,
  getTouchEvent,
  resizedSize,
  clampPointer
} from '@vue-js-modal/core'

export default {
  name: 'VueJsModalResizer',
  props: {
    minHeight: {
      type: Number,
      default: 0
    },
    minWidth: {
      type: Number,
      default: 0
    },
    maxWidth: {
      type: Number,
      default: Number.MAX_SAFE_INTEGER
    },
    maxHeight: {
      type: Number,
      default: Number.MAX_SAFE_INTEGER
    },
    viewportWidth: {
      type: Number,
      required: true
    },
    viewportHeight: {
      type: Number,
      required: true
    },
    resizeIndicator: {
      type: Boolean,
      default: true
    },
    resizeEdges: {
      type: Array,
      required: true
    }
  },
  emits: ['resize', 'resize-stop'],
  data() {
    return {
      clicked: false,
      targetClass: '',
      size: {},
      initialX: 0,
      initialY: 0
    }
  },
  computed: {
    className() {
      const { clicked } = this
      return ['vue-modal-bottomRight', { clicked }]
    },
    getID() {
      if (this.resizeIndicator) return 'vue-modal-triangle'
      else return ''
    }
  },
  mounted() {
    this.$el.addEventListener('mousedown', this.start, false)
    this.$el.addEventListener('touchstart', this.start, false)
  },
  beforeUnmount() {
    this.removeWindowListeners()
  },
  methods: {
    start(event) {
      const { clientX, clientY } = getTouchEvent(event)

      // First class only: the corner handle also gets "clicked" while active.
      this.targetClass = event.target.classList[0] || ''
      this.clicked = true
      this.initialX = clientX
      this.initialY = clientY

      window.addEventListener('mousemove', this.mousemove, false)
      window.addEventListener('mouseup', this.stop, false)
      window.addEventListener('touchmove', this.mousemove, false)
      window.addEventListener('touchend', this.stop, false)

      event.stopPropagation()
      event.preventDefault()
    },

    removeWindowListeners() {
      window.removeEventListener('mousemove', this.mousemove, false)
      window.removeEventListener('mouseup', this.stop, false)
      window.removeEventListener('touchmove', this.mousemove, false)
      window.removeEventListener('touchend', this.stop, false)
    },

    stop() {
      this.clicked = false
      this.targetClass = ''
      this.initialX = 0
      this.initialY = 0

      this.removeWindowListeners()

      this.$emit('resize-stop', {
        element: this.$el.parentElement,
        size: this.size
      })
    },

    mousemove(event) {
      this.resize(event)
    },
    resize(pointerEvent) {
      const el = this.$el.parentElement

      if (!el) return

      const { clientX, clientY } = getTouchEvent(pointerEvent)
      const viewport = {
        width: this.viewportWidth,
        height: this.viewportHeight
      }
      // Outside the window the pointer counts as on its edge, so resizing
      // carries on (and does not jump when it comes back).
      const pointer = clampPointer({ x: clientX, y: clientY }, viewport)
      const styleWidth = parseInt(el.style.width.replace('px', ''))
      const styleHeight = parseInt(el.style.height.replace('px', ''))

      const size = resizedSize({
        handle: this.targetClass,
        pointer,
        previousPointer: { x: this.initialX, y: this.initialY },
        element: {
          left: el.offsetLeft,
          top: el.offsetTop,
          width: styleWidth,
          height: styleHeight
        },
        viewport,
        min: { width: this.minWidth, height: this.minHeight },
        max: {
          width: Math.min(windowWidthWithoutScrollbar(), this.maxWidth),
          height: Math.min(window.innerHeight, this.maxHeight)
        }
      })

      this.initialX = pointer.x
      this.initialY = pointer.y
      this.size = size

      // Growth per dimension, used by Modal to shift itself
      const dimGrowth = {
        width: size.width - styleWidth,
        height: size.height - styleHeight
      }

      el.style.width = size.width + 'px'
      el.style.height = size.height + 'px'

      this.$emit('resize', {
        element: el,
        size,
        direction: this.targetClass,
        dimGrowth
      })
    }
  }
}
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
