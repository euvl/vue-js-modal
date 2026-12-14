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
    :aria-labelledby="
      params.title ? titleId : params.component ? undefined : textId
    "
    :aria-describedby="params.title ? textId : undefined"
    @before-open="beforeOpened"
    @before-close="beforeClosed"
    @opened="$emit('opened', $event)"
    @closed="closed"
  >
    <div class="vue-dialog-content">
      <div
        v-if="params.title"
        :id="titleId"
        class="vue-dialog-content-title"
        :[contentProp].prop="params.title || ''"
      />

      <component
        v-bind="params.props"
        :is="params.component"
        v-if="params.component"
      />
      <div v-else :id="textId" :[contentProp].prop="params.text || ''" />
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
<script setup>
import { computed, markRaw, ref, useId } from 'vue'
import Modal from './Modal.vue'

defineOptions({ name: 'VueJsDialog' })

const props = defineProps({
  /** Modal name for $modal.show(name, params); use one per dialog (#722). */
  name: { type: String, default: 'dialog' },
  width: { type: [Number, String], default: 400 },
  clickToClose: { type: Boolean, default: true },
  transition: { type: String, default: 'vm-transition--modal' },
  /**
   * Render title, text and button titles as HTML (default, as before).
   * Set to false when they can contain user input.
   */
  html: { type: Boolean, default: true }
})

const emit = defineEmits(['before-opened', 'opened', 'before-closed', 'closed'])

/* Screen readers announce the title, or the text when there is none */
const id = useId()
const titleId = `${id}-title`
const textId = `${id}-text`

/* The params of $modal.show('dialog', params) */
const params = ref({})

const contentProp = computed(() => (props.html ? 'innerHTML' : 'textContent'))
const buttons = computed(() => params.value.buttons || [])
/* Buttons share the width equally */
const buttonStyle = computed(() => ({
  flex: `1 1 ${100 / buttons.value.length}%`
}))

const beforeOpened = event => {
  // Raw: params.component is a component definition.
  params.value = markRaw({ ...event.params })
  emit('before-opened', event)
}

// Keep params: a listener may cancel the close.
const beforeClosed = event => emit('before-closed', event)

const closed = event => {
  params.value = {}
  emit('closed', event)
}

const click = (buttonIndex, event, source = 'click') => {
  const handler = buttons.value[buttonIndex]?.handler

  if (typeof handler === 'function') {
    handler(buttonIndex, event, { source })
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
