# Usage

## Configuration

Options are the second argument of `app.use`:

```js
import VModal from 'vue-js-modal'

app.use(VModal, { dialog: true })
```

#### `dialog: Boolean`

Register [`<v-dialog>`](./intro#dialogs).

---

#### `drawer: Boolean`

Register [`<v-drawer>`](./intro#drawers).

---

#### `componentName: String` `default: "Modal"`

The global name of the modal component, for apps that already have a component called `Modal`:

```js
app.use(VModal, { componentName: 'AppModal' })
```

```html
<app-modal name="example">…</app-modal>
```

---

#### `dialogComponentName: String` `default: "VDialog"`

The global name of the dialog component.

---

#### `drawerComponentName: String` `default: "VDrawer"`

The global name of the drawer component.

---

#### `dynamicDefaults: Object`

Modal properties applied to every modal opened with `$modal.open()` or `$modal.show(component)`:

```js
app.use(VModal, { dynamicDefaults: { draggable: true, height: 'auto' } })
```

### TypeScript

`$modal`, `useModal()`, and the global `<Modal>`, `<VDialog>` and `<VDrawer>` components are typed when the package is installed. If you change `componentName`, `dialogComponentName` or `drawerComponentName`, declare the new names:

```ts
// env.d.ts
import type { Modal, Dialog } from 'vue-js-modal'

declare module 'vue' {
  interface GlobalComponents {
    AppModal: typeof Modal
    AppDialog: typeof Dialog
  }
}
```

## API

The API is available as `this.$modal` in any component, and as `useModal()` in `setup()`:

```js
import { useModal } from 'vue-js-modal'

const modal = useModal()
```

---

#### `$modal.show(name, params)`

Opens the modal with this `name`. The modal can be rendered anywhere in the app.

- `name: string`: the modal's name
- `params?: any`: passed to the `before-open` event as `event.params`

```vue
<template>
  <modal name="example">…</modal>
</template>

<script>
export default {
  mounted() {
    this.$modal.show('example', { source: 'page load' })
  }
}
</script>
```

---

#### `$modal.open(component, componentProps, modalProps)`

Opens a component in a modal and returns a promise of the value it is closed with.

- `component`: a component definition, imported or inline
- `componentProps?: object`: props for the component
- `modalProps?: object`: [modal properties](./properties), merged over `dynamicDefaults`, and [modal events](./events) as `onClosed`, `onBeforeClose`, ...

The promise resolves when the modal has closed:

- with `value`, when the component emits `close` with it: `emit('close', value)`
- with `value`, on `handle.close(value)` or `$modal.hide(handle.name, value)`
- with `undefined`, when the modal is dismissed: Escape, an overlay click or `hideAll()`

If a `before-close` listener cancels the close, the promise keeps waiting.

```vue
<!-- ConfirmDelete.vue -->
<script setup lang="ts">
defineProps<{ file: string }>()
const emit = defineEmits<{ close: [confirmed: boolean] }>()
</script>

<template>
  <p>Delete {{ file }}?</p>
  <button @click="emit('close', false)">Cancel</button>
  <button @click="emit('close', true)">Delete</button>
</template>
```

```js
const confirmed = await modal.open(
  ConfirmDelete,
  { file },
  { width: 400, height: 'auto' }
)

if (confirmed) {
  await api.delete(file)
}
```

The returned handle also has:

- `handle.close(value?)`: closes this modal, even before it has finished opening
- `handle.name`: the modal's name, for `$modal.isOpen(name)`

With TypeScript, `open()` checks the component's props, including required ones, and types the result from the component's `close` event: `boolean | undefined` above.

---

#### `$modal.open(name, params)`

Shows the modals with this name, a `<modal>` or a [`<v-dialog>`](./intro#dialogs), and returns a promise of the value it is closed with: `$modal.hide(name, value)`, `handle.close(value)`, or the `value` of the dialog button clicked. It resolves with `undefined` when the modal is dismissed, when no modal has that name (with a console warning, as that is usually a typo), or when `before-open` cancels the opening. If the modal is removed while open, the promise resolves with `undefined` rather than hanging.

```js
const shared = await this.$modal.open('share-modal', { url })
```

If the modal is already open, the call does not reopen it and waits for the same close.

---

#### `$modal.show(component, componentProps, modalProps, modalEvents, componentSlots)`

Opens a component in a modal without returning a promise. Use it when you need to fill the component's slots.

- `component`, `componentProps`, `modalProps`: as for `open()`
- `modalEvents?: object`: [modal event](./events) listeners, by event name
- `componentSlots?: object`: slots for the component, as functions of the slot scope (or VNodes)

The component closes its modal by emitting `close`.

```js
this.$modal.show(
  UserProfile,
  { userId: 42 },
  { height: 'auto', adaptive: true },
  { closed: () => this.refresh() }
)
```

---

#### `$modal.hide(name, params)`

Closes every modal with this `name`. `params` are passed to `before-close` and `closed` as `event.params`.

---

#### `$modal.toggle(name, params)`

Opens the modal if it is closed, and closes it otherwise.

---

#### `$modal.hideAll()`

Closes every open modal.

---

#### `$modal.isOpen(name)`

Whether a modal with this name is open. A modal opened from code counts as open from the moment `open()` or `show()` is called, so a guard like this opens it only once, even on a double click:

```js
if (!modal.isOpen('profile')) {
  modal.open(Profile, {}, { name: 'profile' })
}
```
