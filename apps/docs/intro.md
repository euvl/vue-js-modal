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

const confirmed = await modal.open(
  ConfirmDelete,
  { file: 'notes.txt' },
  { width: 400, height: 'auto' }
)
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

Open it with `$modal.open` and await the button that was clicked:

```js
const confirmed = await this.$modal.open('dialog', {
  title: 'Delete file?',
  text: 'This cannot be undone.',
  buttons: [
    { title: 'Cancel', value: false },
    { title: 'Delete', value: true }
  ]
})

if (confirmed) remove()
```

A button without a `handler` closes the dialog with its `value`. Escape or a click outside resolves with `undefined`. `$modal.show('dialog', params)` opens it the same way, without the promise.

A button with a `handler` leaves closing to the handler, which is called with `(index, event, { source, close })`. Call `close(value)` when it is done, for example after a request:

```js
{ title: 'Delete', handler: async (index, event, { close }) => {
  await remove()
  close(true)
} }
```

All params are optional. `component` and `props` render a component instead of `text`, and `class` is added to the dialog box.

A dialog can also be written in the template, with `v-model` and its content as props. A `<v-dialog>` with `v-model` has no name unless you give it one, so `$modal.show('dialog')` does not open it:

```html
<v-dialog
  v-model="confirmOpen"
  title="Unsaved changes"
  text="Leave without saving?"
  :buttons="[{ title: 'Stay' }, { title: 'Leave', handler: leave }]"
/>
```

The params of `show()` or `open()` take precedence over these props.

Each `<v-dialog>` answers to its `name` (default `"dialog"`), so you can have several: `<v-dialog name="confirm" />` opens with `this.$modal.show('confirm', params)`.

`title`, `text` and button titles are rendered as HTML. If they can contain user input, render them as plain text:

```html
<v-dialog :html="false" />
```

![](https://user-images.githubusercontent.com/1577802/85934434-0dac5300-b8da-11ea-9db5-34fa5a0b7fe0.png)

## Drawers

`<v-drawer>` is a modal that slides in from an edge of the window, for navigation, filters or settings panels. Enable it in the plugin options (or import `Drawer` and register it yourself):

```js
app.use(VModal, { drawer: true })
```

```html
<v-drawer v-model="menuOpen" side="left" aria-label="Menu">
  <nav>…</nav>
</v-drawer>
```

It opens and closes like any modal: `v-model`, a `name` for `$modal.show(name)`, Escape, an overlay click, and the same [events](./events). Focus moves into it and stays there (`focusTrap` is on by default), and the page behind it does not scroll.

| Property     | Default          |                                                                                                                                    |
| ------------ | ---------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `side`       | `"right"`        | `"left"`, `"right"`, `"top"` or `"bottom"`                                                                                         |
| `size`       | `320` / `"auto"` | Width of a left or right drawer, height of a top or bottom one. A number, `"300px"`, `"40%"`, or `"auto"` (as tall as the content) |
| `resizable`  | `false`          | Drag the edge facing the page to resize it. Needs a fixed `size`                                                                   |
| `lockScroll` | `true`           | Stop the page from scrolling while it is open                                                                                      |

Left and right drawers are full height, top and bottom ones full width, and none is wider or taller than the window. Their content scrolls inside the drawer. The other [modal properties](./properties), such as `name`, `clickToClose`, `escape`, `teleport`, `classes`, `minWidth` or `transition`, work as on `<Modal>`. The ones that place a modal (`width`, `height`, `shiftX`, `shiftY`, `draggable`, `adaptive`) are decided by `side` and `size`.

Any component opens in a drawer from code too, with `drawer` in the modal properties: `true` for the right side, or the side:

```js
const filters = await this.$modal.open(
  Filters,
  { current },
  { drawer: 'left', size: 360 }
)
```

The drawer box has the classes `vm--drawer` and `vm--drawer-{side}`; its content is in `.vm--drawer-body`. The default transition is `vm-transition--drawer-{side}`.
