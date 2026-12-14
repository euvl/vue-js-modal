<template>
  <div class="model-demo">
    <p>
      Opened with
      <code>$modal.open(Sheet, {}, { drawer: 'bottom' })</code>. As tall as its
      content.
    </p>
    <button class="btn" @click="emit('close', 'shared')">Share</button>
    <button class="btn" @click="emit('close')">Cancel</button>
  </div>
</template>

<script setup>
const emit = defineEmits(['close'])
</script>
