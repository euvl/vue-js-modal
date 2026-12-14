# Usage

## Configuration

Configuration options can be passed as a second argument to `app.use`.

```js
import VModal from 'vue-js-modal'

app.use(VModal, { ... })
```

#### `dialog: Boolean`

Enables [dialogs](./intro#dialogs).

---

#### `componentName: String`

Changes component name from "Modal" to any other string value. It is useful when there is already a global "modal" component.

```js
app.use(VModal, { componentName: 'Foo' })
```

```html
<foo name="example">This is a modal</foo>
```

---

#### `dialogComponentName: String`

Changes the dialog component name from "VDialog" (`<v-dialog />`).

---

#### `dynamicDefaults: object`

Default properties that are injected into dynamic modals.

```js
app.use(VModal, { dynamicDefaults: { draggable: true, resizable: true } })
```

## API

Plugin API can be called within any component through `this.$modal`, or in `setup()` through `useModal()`:

---

#### `$modal.show(name, params)`

**Arguments:**

`name: string` - Name of the modal

`params?: object` - Any data that you would want to pass into the modal (`@before-open` event handler will contain `params` in the event)

**Description:**

Shows a static modal. Modal component can be defined anywhere within the same or any ancestor component.

```vue
<template>
  <modal name="example">This is an example</modal>
</template>

<script>
export default {
  name: 'MyComponent',
  mounted() {
    this.$modal.show('example')
  }
}
</script>
```

#### `$modal.open(component, componentProps, modalProps)`

Shows a component in a modal and returns a promise of the value it is closed with.

- `component`: a component definition (imported or inline)
- `componentProps?: object`: props for the component
- `modalProps?: object`: [modal properties](./properties), merged over `dynamicDefaults`; [modal events](./events) as `onClosed`, `onBeforeClose`, ...

The promise resolves when the modal has closed:

- with `value`, when the component emits `close` with it: `emit('close', value)`
- with `value`, on `handle.close(value)` or `$modal.hide(handle.name, value)`
- with `undefined`, when it is dismissed: Escape, an overlay click or `hideAll()`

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
import { useModal } from 'vue-js-modal'

const modal = useModal()

async function remove(file) {
  // boolean | undefined; undefined when dismissed
  const confirmed = await modal.open(ConfirmDelete, { file }, { width: 400, height: 'auto' })

  if (confirmed) {
    await api.delete(file)
  }
}
```

The returned handle also has:

- `handle.close(value?)`: close the modal from outside
- `handle.name`: its name, for `$modal.isOpen(name)` and the like

With TypeScript, `open()` checks the component's props (required ones included) and types the result from the component's `close` event.

---

#### `$modal.show(component, componentProps, modalProps, modalEvents, componentSlots)`

Creates a modal at runtime from a component. The container for dynamic modals is mounted on first use.

- `component`: a component definition (imported or inline)
- `componentProps?: object`: props for the component
- `modalProps?: object`: [modal properties](./properties), merged over `dynamicDefaults`
- `modalEvents?: object`: [modal event](./events) listeners
- `componentSlots?: object`: slots for the component, as functions of the slot scope (or VNodes)

The component can close its modal with `this.$emit('close')`.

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

Hides the modal with the given `name`. `params` are passed to `before-close`.

---

#### `$modal.toggle(name, params)`

Shows the modal if it is hidden, hides it otherwise.

---

#### `$modal.hideAll()`

Hides every open modal, static and dynamic.

---

#### `$modal.isOpen(name)`

Whether a modal with this name is open. A dynamic modal counts from the moment `show()` is called, so a double click opens it once:

```js
if (!this.$modal.isOpen('profile')) {
  this.$modal.show(Profile, {}, { name: 'profile' })
}
```
