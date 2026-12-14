<template>
  <Modal
    ref="modal"
    :name="modalName"
    :model-value="modelValue"
    height="auto"
    :classes="['vue-dialog', content.class]"
    :width="width"
    :shift-y="0.3"
    :adaptive="true"
    :focus-trap="true"
    :click-to-close="clickToClose"
    :transition="transition"
    :aria-labelledby="
      content.title ? titleId : content.component ? undefined : textId
    "
    :aria-describedby="content.title ? textId : undefined"
    @update:model-value="$emit('update:modelValue', $event)"
    @before-open="beforeOpened"
    @before-close="beforeClosed"
    @opened="$emit('opened', $event)"
    @closed="closed"
  >
    <div class="vue-dialog-content">
      <div
        v-if="content.title"
        :id="titleId"
        class="vue-dialog-content-title"
        :[contentProp].prop="content.title || ''"
      />

      <component
        v-bind="content.props"
        :is="content.component"
        v-if="content.component"
      />
      <div v-else :id="textId" :[contentProp].prop="content.text || ''" />
    </div>
    <div v-if="buttonList.length" class="vue-dialog-buttons">
      <button
        v-for="(button, index) in buttonList"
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
import { computed, markRaw, ref, useId, useTemplateRef } from 'vue'
import Modal from './Modal.vue'

defineOptions({ name: 'VueJsDialog' })

const props = defineProps({
  /**
   * Modal name for $modal.show(name, params); use one per dialog (#722).
   * Default "dialog", or none with v-model.
   */
  name: { type: String, default: undefined },
  /** v-model: whether the dialog is open */
  modelValue: { type: Boolean, default: undefined },
  /*
   * Content for a dialog written in the template. The params of
   * $modal.show(name, params) / $modal.open(name, params) take precedence.
   */
  title: { type: String, default: undefined },
  text: { type: String, default: undefined },
  /** [{ title, value, handler, class }] */
  buttons: { type: Array, default: undefined },
  width: { type: [Number, String], default: 400 },
  clickToClose: { type: Boolean, default: true },
  transition: { type: String, default: 'vm-transition--modal' },
  /**
   * Render title, text and button titles as HTML (default, as before).
   * Set to false when they can contain user input.
   */
  html: { type: Boolean, default: true }
})

const emit = defineEmits([
  'update:modelValue',
  'before-opened',
  'opened',
  'before-closed',
  'closed'
])

const modal = useTemplateRef('modal')

/* A v-model dialog is not opened by $modal.show('dialog') too */
const modalName = computed(
  () => props.name ?? (props.modelValue === undefined ? 'dialog' : undefined)
)

/* Screen readers announce the title, or the text when there is none */
const id = useId()
const titleId = `${id}-title`
const textId = `${id}-text`

/* The params of $modal.show('dialog', params) */
const params = ref({})

/* Props, overridden by the params it was opened with */
const content = computed(() => ({
  title: props.title,
  text: props.text,
  buttons: props.buttons,
  ...params.value
}))

const contentProp = computed(() => (props.html ? 'innerHTML' : 'textContent'))
const buttonList = computed(() => content.value.buttons || [])
/* Buttons share the width equally */
const buttonStyle = computed(() => ({
  flex: `1 1 ${100 / buttonList.value.length}%`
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

/* Resolves $modal.open(name) with value; before-closed can still cancel */
const close = value => modal.value?.toggle(false, value)

/**
 * A button with a handler leaves closing to it: handler(index, event,
 * { source, close }). One without closes the dialog with its value.
 */
const click = (buttonIndex, event, source = 'click') => {
  const button = buttonList.value[buttonIndex]

  if (typeof button?.handler === 'function') {
    button.handler(buttonIndex, event, { source, close })
  } else if (button) {
    close(button.value)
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
