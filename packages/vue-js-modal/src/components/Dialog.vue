<template>
  <Modal
    :name="name"
    height="auto"
    :classes="['vue-dialog', params.class]"
    :width="width"
    :shift-y="0.3"
    :adaptive="true"
    :focus-trap="true"
    :click-to-close="clickToClose"
    :transition="transition"
    @before-open="beforeOpened"
    @before-close="beforeClosed"
    @opened="$emit('opened', $event)"
    @closed="closed"
  >
    <div class="vue-dialog-content">
      <div
        v-if="params.title"
        class="vue-dialog-content-title"
        :[contentProp].prop="params.title || ''"
      />

      <component
        v-bind="params.props"
        :is="params.component"
        v-if="params.component"
      />
      <div v-else :[contentProp].prop="params.text || ''" />
    </div>
    <div v-if="buttons.length" class="vue-dialog-buttons">
      <button
        v-for="(button, index) in buttons"
        :key="index"
        :class="button.class || 'vue-dialog-button'"
        type="button"
        tabindex="0"
        :style="buttonStyle"
        :[contentProp].prop="button.title"
        @click.stop="click(index, $event)"
      />
    </div>
    <div v-else class="vue-dialog-buttons-none" />
  </Modal>
</template>
<script>
import { markRaw } from 'vue'
import Modal from './Modal.vue'

export default {
  name: 'VueJsDialog',
  components: { Modal },
  props: {
    /** Modal name for $modal.show(name, params); use one per dialog (#722). */
    name: {
      type: String,
      default: 'dialog'
    },
    width: {
      type: [Number, String],
      default: 400
    },
    clickToClose: {
      type: Boolean,
      default: true
    },
    transition: {
      type: String,
      default: 'vm-transition--modal'
    },
    /**
     * Render title, text and button titles as HTML (default, as before).
     * Set to false when they can contain user input.
     */
    html: {
      type: Boolean,
      default: true
    }
  },
  emits: ['before-opened', 'opened', 'before-closed', 'closed'],
  data() {
    return {
      params: {}
    }
  },
  computed: {
    contentProp() {
      return this.html ? 'innerHTML' : 'textContent'
    },
    buttons() {
      return this.params.buttons || []
    },
    /**
     * Returns FLEX style with correct width for arbitrary number of
     * buttons.
     */
    buttonStyle() {
      return {
        flex: `1 1 ${100 / this.buttons.length}%`
      }
    }
  },
  methods: {
    beforeOpened(event) {
      // Raw: params.component is a component definition.
      this.params = markRaw({ ...event.params })
      this.$emit('before-opened', event)
    },

    beforeClosed(event) {
      // Keep params: a listener may cancel the close.
      this.$emit('before-closed', event)
    },

    closed(event) {
      this.params = {}
      this.$emit('closed', event)
    },

    click(buttonIndex, event, source = 'click') {
      const button = this.buttons[buttonIndex]
      const handler = button?.handler

      if (typeof handler === 'function') {
        handler(buttonIndex, event, { source })
      }
    }
  }
}
</script>
<style>
.vue-dialog {
  font-size: 14px;
}

.vue-dialog div {
  box-sizing: border-box;
}

.vue-dialog-content {
  flex: 1 0 auto;
  width: 100%;
  padding: 14px;
}

.vue-dialog-content-title {
  font-weight: 600;
  padding-bottom: 14px;
}

.vue-dialog-buttons {
  display: flex;
  flex: 0 1 auto;
  width: 100%;
  border-top: 1px solid #eee;
}

.vue-dialog-buttons-none {
  width: 100%;
  padding-bottom: 14px;
}

.vue-dialog-button {
  font-size: inherit;
  background: transparent;
  padding: 0;
  margin: 0;
  border: 0;
  cursor: pointer;
  box-sizing: border-box;
  line-height: 40px;
  height: 40px;
  color: inherit;
  font: inherit;
  outline: none;
}

.vue-dialog-button:hover {
  background: #f9f9f9;
}

.vue-dialog-button:active {
  background: #f3f3f3;
}

.vue-dialog-button:not(:first-of-type) {
  border-left: 1px solid #eee;
}
</style>
