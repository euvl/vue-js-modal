<template>
  <div class="example-modal-content">
    <h2>{{ title }}</h2>
    <p class="named-note">
      Name: <code>{{ name }}</code>
    </p>
    <button class="btn" @click="$modal.hide(name)">Close using name</button>
    <button class="btn" @click="$emit('close')">Close using events</button>
    <button class="btn" @click="$modal.hideAll()">Close all modals</button>
  </div>
</template>

<script>
export default {
  props: {
    name: { type: String, required: true },
    title: { type: String, required: true }
  },
  emits: ['close']
}
</script>

<style>
.named-note {
  margin: 0 0 10px;
  color: #7a7a82;
  font-size: 12.5px;
}
</style>
