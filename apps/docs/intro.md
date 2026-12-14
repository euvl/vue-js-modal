# Introduction

There are three ways to open a modal:

- **`v-model`**: bind `<modal>` to a boolean
- **By name**: give `<modal>` a `name` and open it from anywhere with `$modal.show(name)`
- **From code**: open any component in a modal with `$modal.open()`, and `await` its answer

`this.$modal` in the Options API and `useModal()` in `setup()` are the same API.

## v-model

```vue
<script setup>
import { ref } from 'vue'

const open = ref(false)
</script>

<template>
  <button @click="open = true">Settings</button>

  <modal v-model="open" height="auto">
    <h2>Settings</h2>
    <button @click="open = false">Done</button>
  </modal>
</template>
```

Escape, an overlay click and `$modal.hide()` set `open` back to `false`.

## By name

A named modal can be opened and closed from any component, not only the one that renders it:

```vue
<template>
  <modal name="welcome">Welcome back!</modal>
</template>
```

```js
this.$modal.show('welcome')
this.$modal.hide('welcome')

// in setup()
const modal = useModal()
modal.show('welcome')
```

Params passed to `show(name, params)` reach the [`before-open`](./events) event.

## From code

`$modal.open()` renders a component in a modal at runtime, so it needs no `<modal>` in a template. It returns a promise of the value the component closes with:

```vue
<!-- ConfirmDelete.vue -->
<script setup>
defineProps({ file: String })
const emit = defineEmits(['close'])
</script>

<template>
  <p>Delete {{ file }}?</p>
  <button @click="emit('close', false)">Cancel</button>
  <button @click="emit('close', true)">Delete</button>
</template>
```

```js
import { useModal } from 'vue-js-modal'
import ConfirmDelete from './ConfirmDelete.vue'

const modal = useModal()

const confirmed = await modal.open(ConfirmDelete, { file: 'notes.txt' }, { width: 400, height: 'auto' })
// true or false, or undefined when dismissed with Escape or a click outside
```

The arguments are the component, its props, and [modal properties](./properties) (with [events](./events) as `onClosed`, `onBeforeClose`, ...). See [`$modal.open`](./usage#modal-open-component-componentprops-modalprops) for the details.

`$modal.show(component, props, modalProps, events, slots)` also opens a component, without returning a promise, and can fill the component's slots.

Default properties for every modal opened from code:

```js
app.use(VModal, {
  dynamicDefaults: {
    draggable: true,
    height: 'auto'
  }
})
```

## Dialogs

`<v-dialog>` is a ready-made dialog with a title, text and buttons, for alerts and quick confirmations. Enable it in the plugin options and add it once:

```js
app.use(VModal, { dialog: true })
```

```html
<v-dialog />
```

```js
this.$modal.show('dialog', {
  title: 'Delete file?',
  text: 'This cannot be undone.',
  buttons: [
    { title: 'Cancel', handler: () => this.$modal.hide('dialog') },
    { title: 'Delete', handler: () => remove() }
  ]
})
```

All params are optional. A button handler is called with `(index, event, { source })`.

Each `<v-dialog>` answers to its `name` (default `"dialog"`), so you can have several: `<v-dialog name="confirm" />` opens with `this.$modal.show('confirm', params)`.

`title`, `text` and button titles are rendered as HTML. If they can contain user input, render them as plain text:

```html
<v-dialog :html="false" />
```

![](https://user-images.githubusercontent.com/1577802/85934434-0dac5300-b8da-11ea-9db5-34fa5a0b7fe0.png)
