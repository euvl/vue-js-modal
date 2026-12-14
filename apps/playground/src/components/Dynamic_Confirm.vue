<template>
  <div class="model-demo">
    <p>
      Delete <code>{{ file }}</code>?
    </p>
    <p>
      Opened with <code>await $modal.open()</code>. Escape or a click outside
      resolves with undefined.
    </p>
    <button class="btn" @click="emit('close', false)">Cancel</button>
    <button class="btn" @click="emit('close', true)">Delete</button>
  </div>
</template>

<script setup>
defineProps({ file: { type: String, required: true } })
const emit = defineEmits(['close'])
</script>
