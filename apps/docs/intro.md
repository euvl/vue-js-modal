# Introduction

The library supports 2 types of modals - static and dynamic.

- **Static** are defined explicitly though the template.
- **Dynamic** are generated based on the configuration passed into the "show modal" function.

## Static modals

Modals are defined by simply using the `<modal />` component. To control it's visibility - use `$modal.show` / `$modal.hide` functions, for example:

```vue{2,4,12,15}
<template>
    <modal name="my-first-modal">
        This is my first modal
    </modal>
</template>

<script>
export default {
    name: 'MyComponent',
    methods: {
        show () {
            this.$modal.show('my-first-modal');
        },
        hide () {
            this.$modal.hide('my-first-modal');
        }
    },
    mounted () {
        this.show()
    }
}
</script>
```

## Dynamic modals

In order to instantiate modals at runtime (for lazy-loading or de-cluttering templates), it is possible to create modals dynamically.

To show dynamic modal you can use the same `$modal.show` function with extended API:

```js
this.$modal.show(
  component,
  component_properties,
  modal_properties,
  modal_events,
  component_slots
)
```

- `component` - inline or imported Vue component definition
- `component_properties` - any properties that are used within the `component_definition`
- `modal_properties` -modal component properties (see Properties section)
- `modal_events` - modal event handlers (see Events section)
- `component_slots` - slots for the component: VNodes, or functions of the slot scope

Using **imported** component definition:

```js
import MyComponent from './MyComponent.vue'

...

this.$modal.show(
  MyComponent,
  { text: 'This text is passed as a property' },
  { draggable: true }
)
```

---

Using an **inline** component with a render function:

```js
import { h } from 'vue'

this.$modal.show(
  {
    props: ['text'],
    render() {
      return h('div', [h('h1', 'This is created inline'), h('p', this.text)])
    }
  },
  { text: 'This text is passed as a property' },
  { height: 'auto' },
  { 'before-close': event => {} }
)
```

Inline `template:` strings work only with Vue's full build (`vue/dist/vue.esm-bundler.js`), which includes the template compiler.

Other than defining the `name` modal parameter, it's also possible to close dynamic modals by emitting `'close'` event:

```vue{4}
<!-- Confirm.vue -->
<template>
  <p>Close using this button:</p>
  <button @click="$emit('close')">Close</button>
</template>
```

```js
this.$modal.show(Confirm)
```

It is possible to set default property values for dynamic modals:

```js{4-8}
import VModal from 'vue-js-modal'

app.use(VModal, {
  dynamicDefaults: {
    draggable: true,
    resizable: true,
    height: 'auto'
  }
})
```

## Dialogs

Dialog is a simplified version of the modal which has most parameters set by default and is useful for quick prototyping, alerts, etc. Dialog is merely an example of how easy it is to create modals that fit your project needs. Nevertheless, you can use it if you set `dialog: true` in plugin configuration:

```js
app.use(VModal, { dialog: true })
```

And include this component in your project:

```html
<v-dialog />
```

Each `<v-dialog>` answers to its `name` (default `"dialog"`), so you can have several: `<v-dialog name="confirm" />` opens with `this.$modal.show('confirm', params)`.

To show modal follow this example (all params except of “text” are optional):

```js
this.$modal.show('dialog', {
  title: 'The standard Lorem Ipsum passage',
  text: 'Lorem ipsum dolor sit amet, ...',
  buttons: [
    {
      title: 'Cancel',
      handler: () => {
        this.$modal.hide('dialog')
      }
    },
    {
      title: 'Like',
      handler: () => {
        alert('Like action')
      }
    },
    {
      title: 'Repost',
      handler: () => {
        alert('Repost action')
      }
    }
  ]
})
```

Note that the name should be `'dialog'`!

`title`, `text` and button titles are rendered as HTML. If they can contain user input, render them as plain text instead:

```html
<v-dialog :html="false" />
```

![](https://user-images.githubusercontent.com/1577802/85934434-0dac5300-b8da-11ea-9db5-34fa5a0b7fe0.png)
