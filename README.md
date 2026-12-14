# vue-js-modal

Modal and dialog components for Vue 3: declared in a template or opened from code, draggable, resizable, adaptive and accessible.

[![npm](https://img.shields.io/npm/v/vue-js-modal.svg)](https://www.npmjs.com/package/vue-js-modal)
[![downloads](https://img.shields.io/npm/dm/vue-js-modal.svg)](https://www.npmjs.com/package/vue-js-modal)
[![CI](https://github.com/euvl/vue-js-modal/actions/workflows/tests.yml/badge.svg)](https://github.com/euvl/vue-js-modal/actions/workflows/tests.yml)
[![license](https://img.shields.io/npm/l/vue-js-modal.svg)](LICENSE.md)

[Documentation](https://euvl.github.io/vue-js-modal/) · [Demo](http://vue-js-modal.yev.io/) · [Changelog](CHANGELOG)

## Install

```bash
npm install vue-js-modal
```

```js
import { createApp } from 'vue'
import VModal from 'vue-js-modal'

createApp(App).use(VModal).mount('#app')
```

Requires Vue 3.5+. For Vue 2, use `vue-js-modal@2` ([2.x branch](https://github.com/euvl/vue-js-modal/tree/2.x)).

## Usage

```html
<modal v-model="open">Hello!</modal>
```

Or give it a name and open it from anywhere:

```html
<modal name="hello">Hello!</modal>
```

```js
this.$modal.show('hello')
this.$modal.hide('hello')

// or, in setup()
const modal = useModal()
modal.show('hello')
```

Open any component in a modal and wait for its answer:

```js
const modal = useModal()
const confirmed = await modal.open(ConfirmDelete, { file: 'notes.txt' }, { width: 400 })

// in ConfirmDelete.vue
emit('close', true)
```

The promise resolves with the value the component closes with, or `undefined` when the user dismisses it (Escape, a click outside). With TypeScript, the component's props and close value are checked.

Dialog for quick confirmations, enabled with `app.use(VModal, { dialog: true })` and `<v-dialog />`:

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

See the [documentation](https://euvl.github.io/vue-js-modal/) for all props, events and options.

## Nuxt

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  modules: ['vue-js-modal/nuxt'],
  vueJsModal: { dialog: true }
})
```

The plugin, the stylesheet and `useModal()` (auto-imported) are set up for Nuxt 3 and 4, with server rendering.

## SSR and CSS

Styles are injected by default. To load them yourself, or for server rendering:

```js
import VModal from 'vue-js-modal/nocss'
import 'vue-js-modal/styles.css'
```

## Development

pnpm + Turborepo workspace:

| Path                     | Contents                                       |
| ------------------------ | ---------------------------------------------- |
| `packages/vue-js-modal`  | The published library                          |
| `packages/core`          | Framework-free geometry, focus trap, DOM utils |
| `packages/test-utils`    | Shared test helpers                            |
| `packages/eslint-config` | Shared lint config                             |
| `apps/playground`        | Examples site (`pnpm --filter playground dev`) |
| `apps/docs`              | Documentation (`pnpm --filter docs dev`)       |

```bash
pnpm install
pnpm check   # lint, type tests, tests, build
```

## Support

The project is maintained in spare time. If it helps you, consider [sponsoring](https://github.com/sponsors/euvl).

## License

[MIT](LICENSE.md)
