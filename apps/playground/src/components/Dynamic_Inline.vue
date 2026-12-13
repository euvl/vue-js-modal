<template>
  <div class="example-modal-content">
    <p>Component opened with $modal.show(component, props).</p>
    <p>{{ text }}</p>
    <p>
      This component is draggable because of the "dynamicDefaults" plugin
      option.
    </p>
  </div>
</template>

<script>
export default {
  props: {
    text: { type: String, required: true }
  }
}
</script>
