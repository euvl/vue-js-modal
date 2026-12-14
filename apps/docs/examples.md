# Examples

Try them live in the [demo](http://vue-js-modal.yev.io/). Its source is in [`apps/playground`](https://github.com/euvl/vue-js-modal/tree/master/apps/playground/src).

## Fit any screen

`adaptive` keeps the modal inside the window, and `height: auto` with `scrollable` lets long content scroll.

```html
<modal
  name="terms"
  width="60%"
  height="auto"
  :max-width="800"
  :adaptive="true"
  :scrollable="true"
>
  <TermsOfService />
</modal>
```

## Drag by a header

Pass a CSS selector to `draggable` to drag by one element only. Inputs inside the modal stay usable.

```html
<modal
  name="window"
  draggable=".window-header"
  :resizable="true"
  :min-width="300"
  :min-height="200"
>
  <div class="window-header">Drag me</div>
  <div class="window-body">…</div>
</modal>
```

## Block closing until a form is saved

Call `event.cancel()` in `before-close` to keep the modal open.

```vue
<template>
  <modal name="edit" @before-close="beforeClose">
    <form @input="dirty = true" @submit.prevent="save">…</form>
  </modal>
</template>

<script>
export default {
  data: () => ({ dirty: false }),
  methods: {
    beforeClose(event) {
      if (this.dirty) event.cancel()
    },
    async save() {
      await api.save()
      this.dirty = false
      this.$modal.hide('edit')
    }
  }
}
</script>
```

## Pass data when opening

Params given to `$modal.show(name, params)` reach `before-open`, which can also cancel the opening.

```vue
<template>
  <modal name="user" @before-open="beforeOpen">{{ user && user.name }}</modal>
</template>

<script>
export default {
  data: () => ({ user: null }),
  methods: {
    beforeOpen(event) {
      if (!event.params.user) return event.cancel()
      this.user = event.params.user
    }
  }
}
</script>
```

```js
this.$modal.show('user', { user })
```

## Open a component and get a result

`$modal.open()` resolves with the value the component closes with, or `undefined` when the user dismisses it.

```vue
<!-- RenameFile.vue -->
<script setup>
import { ref } from 'vue'

const props = defineProps({ name: String })
const emit = defineEmits(['close'])
const value = ref(props.name)
</script>

<template>
  <form @submit.prevent="emit('close', value)">
    <input v-model="value" autofocus />
    <button>Rename</button>
  </form>
</template>
```

```js
const newName = await modal.open(
  RenameFile,
  { name: file.name },
  { height: 'auto', adaptive: true }
)

if (newName) await rename(file, newName)
```

The input has `autofocus`, so it takes focus when the modal opens.

## Fill a dynamic modal's slots

The 5th argument passes slots to the component, as functions that take the slot scope. `h` is imported from `vue`.

```js
this.$modal.show(
  Card,
  { title: 'Upload complete' },
  { height: 'auto' },
  {},
  {
    footer: () => h('a', { href: url }, 'Open file')
  }
)
```

## Confirm with a dialog

Enable dialogs with `app.use(VModal, { dialog: true })` and add `<v-dialog />` once.

```js
const confirmed = await this.$modal.open('dialog', {
  title: 'Delete project?',
  text: 'This cannot be undone.',
  buttons: [
    { title: 'Cancel', value: false },
    { title: 'Delete', value: true }
  ]
})

if (confirmed) await this.deleteProject()
```

To keep the dialog open while the work runs, close it from a handler instead:

```js
buttons: [
  { title: 'Cancel', value: false },
  {
    title: 'Delete',
    handler: async (index, event, { close }) => {
      await this.deleteProject()
      close(true)
    }
  }
]
```

## A side panel

```html
<template>
  <button @click="open = true">Filters</button>

  <v-drawer
    v-model="open"
    side="right"
    :size="360"
    resizable
    aria-label="Filters"
  >
    <form class="filters" @submit.prevent="open = false">
      …
      <button type="submit">Apply</button>
    </form>
  </v-drawer>
</template>
```

With `resizable`, the left edge of a right drawer drags to make it wider; its `minWidth` and `maxWidth` hold.

For a bottom sheet as tall as its content, leave out `size`: `<v-drawer side="bottom">`.

## Close everything

```js
this.$modal.hideAll()
```
