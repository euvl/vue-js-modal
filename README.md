# vue-js-modal

Modal and dialog components for Vue 2: static or created at runtime, draggable, resizable, adaptive and accessible.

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
import Vue from 'vue'
import VModal from 'vue-js-modal'

Vue.use(VModal)
```

Requires Vue 2.6 or 2.7. Vue 3 support is in development.

## Usage

```html
<modal name="hello">Hello!</modal>
```

```js
this.$modal.show('hello')
this.$modal.hide('hello')
```

Create a modal at runtime from any component:

```js
this.$modal.show(
  MyComponent,
  { userId: 1 },
  { draggable: true, height: 'auto' }
)
```

Dialog for quick confirmations, enabled with `Vue.use(VModal, { dialog: true })` and `<v-dialog />`:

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

## SSR and CSS

Styles are injected by default. To load them yourself, or for server rendering:

```js
import VModal from 'vue-js-modal/dist/ssr.nocss'
import 'vue-js-modal/dist/styles.css'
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
