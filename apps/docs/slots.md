# Slots

#### `default`

The modal's content.

---

#### `top-right`

Content placed in the top-right corner of the overlay, outside the modal box. It is the usual place for a close button. The library adds no button of its own, so style it to fit your design:

```vue
<template>
  <modal name="photo">
    <template #top-right>
      <button class="close-button" aria-label="Close" @click="$modal.hide('photo')">
        ×
      </button>
    </template>
    <img :src="photo.url" :alt="photo.description" />
  </modal>
</template>
```
