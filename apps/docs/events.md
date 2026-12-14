# Events

## Events

#### `@before-open`

Emits while modal is still invisible, but was added to the DOM. Further opening of the modal can be blocked from this event listener by calling `event.cancel()` .

---

#### `@opened`

Emits after modal became visible or started transition.

---

#### `@before-close`

Emits before modal is going to be closed. Further closing of the modal can be blocked from this event listener by calling `event.cancel()` .

---

#### `@closed`

Emits once the modal and overlay have finished their leave transitions and are removed.

`event.params` holds what the modal was closed with: `$modal.hide(name, params)`, or the value a dynamic modal's component emitted with `close`. It is `undefined` for Escape and overlay clicks.

---

#### `@resize`

Emits while the modal is resized with the mouse or touch (`resizable`). `event.size` holds the new `{ width, height }` in pixels.

---

## Event cancellation

Opening and closing can be canceled by calling `event.cancel()` function in either `before-open` or `before-close` event handlers.

## Examples

Static modal:

```vue{24}
<template>
  <modal name="example"
         @before-open="beforeOpen"
         @before-close="beforeClose">
    <span>Hello, {{ name }}!</span>
  </modal>
</template>
<script>
import { h } from 'vue'

export default {
  name: 'Example',
  data () {
    return {
      name: 'Tom'
    }
  },
  methods: {
    beforeOpen (event) {
      console.log('Opening...')
    },
    beforeClose (event) {
      console.log('Closing...')
      // What a gamble... 50% chance to cancel closing
      if (Math.random() < 0.5) {
        event.cancel()
      }
    }
  }
}
</script>
```

Dynamic modal:

```vue
<script>
export default {
  name: 'Example',
  data() {
    return {
      name: 'Tom'
    }
  },
  methods: {
    openModal() {
      this.$modal.show(
        {
          props: ['name'],
          render() {
            return h('span', `Hello, ${this.name}!`)
          }
        },
        {
          name: this.name
        },
        {
          width: 300,
          height: 300
        },
        {
          'before-open': this.beforeOpen,
          'before-close': this.beforeClose
        }
      )
    },
    beforeOpen(event) {
      console.log('Opening...')
    },
    beforeClose(event) {
      console.log('Closing...')
      // What a gamble... 50% chance to cancel closing
      if (Math.random() < 0.5) {
        event.cancel()
      }
    }
  }
}
</script>
```
