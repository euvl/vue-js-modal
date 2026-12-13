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

Dynamic modals take props and listeners. The component closes itself with `$emit('close')`.

```vue
<!-- RenameFile.vue -->
<template>
  <form @submit.prevent="submit">
    <input v-model="value" />
    <button>Rename</button>
  </form>
</template>

<script>
export default {
  props: ['name', 'onRename'],
  emits: ['close'],
  data() {
    return { value: this.name }
  },
  methods: {
    submit() {
      this.onRename(this.value)
      this.$emit('close')
    }
  }
}
</script>
```

```js
this.$modal.show(
  RenameFile,
  { name: file.name, onRename: name => this.rename(file, name) },
  { height: 'auto', adaptive: true }
)
```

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
this.$modal.show('dialog', {
  title: 'Delete project?',
  text: 'This cannot be undone.',
  buttons: [
    { title: 'Cancel', handler: () => this.$modal.hide('dialog') },
    {
      title: 'Delete',
      handler: async () => {
        await this.deleteProject()
        this.$modal.hide('dialog')
      }
    }
  ]
})
```

## Close everything

```js
this.$modal.hideAll()
```
