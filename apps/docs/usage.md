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
