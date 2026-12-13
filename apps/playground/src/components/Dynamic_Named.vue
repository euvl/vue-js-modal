<template>
  <div class="example-modal-content">
    <h2>{{ name }}</h2>
    <button class="btn" @click="$modal.hide(name)">Close using name</button>
    <button class="btn" @click="$emit('close')">Close using events</button>
    <button class="btn" @click="$modal.hideAll()">Close all modals</button>
  </div>
</template>

<script>
export default {
  props: {
    name: { type: String, required: true }
  },
  emits: ['close']
}
</script>
