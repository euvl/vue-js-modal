# Events

#### `@before-open`

Emitted when the modal starts to open, before anything is rendered. `event.params` holds the params passed to `$modal.show(name, params)`. Call `event.cancel()` to keep the modal closed.

---

#### `@opened`

Emitted when the modal has finished its enter transition.

---

#### `@before-close`

Emitted when the modal starts to close. `event.params` holds the params passed to `$modal.hide(name, params)`. Call `event.cancel()` to keep the modal open.

---

#### `@closed`

Emitted when the modal and the overlay have finished their leave transitions and are removed.

`event.params` holds what the modal was closed with: the params of `$modal.hide(name, params)`, or the value a component opened with `$modal.open()` emitted with `close`. It is `undefined` for Escape and overlay clicks.

---

#### `@resize`

Emitted while the modal is resized by its handles (`resizable`). `event.size` holds the new `{ width, height }` in pixels.

---

#### `@update:modelValue`

Emitted with `true` or `false` when a modal bound with `v-model` opens or closes.

## The event object

| Property | Description |
| -------- | ----------- |
| `name` | The modal's name; `undefined` for a modal without one |
| `ref` | The modal's dialog element; `null` before it is rendered |
| `state` | `"before-open"`, `"opened"`, `"before-close"` or `"closed"` |
| `params` | See the events above |
| `cancel()` | `before-open` and `before-close` only: stop the modal from opening or closing |
| `size` | `resize` only: `{ width, height }` |

## Examples

Keep a form open while it has unsaved changes:

```vue
<script setup>
import { ref } from 'vue'

const dirty = ref(false)

function beforeClose(event) {
  if (dirty.value && !window.confirm('Discard your changes?')) {
    event.cancel()
  }
}
</script>

<template>
  <modal name="edit-profile" @before-close="beforeClose">
    <form @input="dirty = true">…</form>
  </modal>
</template>
```

Load data before a modal opens, and refuse to open without it:

```vue
<script setup>
import { ref } from 'vue'

const order = ref(null)

function beforeOpen(event) {
  if (!event.params?.order) {
    event.cancel()
    return
  }
  order.value = event.params.order
}
</script>

<template>
  <modal name="order" @before-open="beforeOpen" @closed="order = null">
    <OrderDetails v-if="order" :order="order" />
  </modal>
</template>
```

```js
modal.show('order', { order })
```

Listen to events of a modal opened from code by passing them as `on…` properties:

```js
const result = await modal.open(EditProfile, { userId }, {
  onBeforeClose: event => {
    if (hasUnsavedChanges()) event.cancel()
  },
  onClosed: () => refreshProfile()
})
```
