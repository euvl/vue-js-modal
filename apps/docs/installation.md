# Installation

```bash
npm install vue-js-modal
```

Version 3 requires Vue 3.5 or newer. For Vue 2, use [version 2](https://github.com/euvl/vue-js-modal/tree/2.x) (`npm install vue-js-modal@2`).

## Client

```js
import { createApp } from 'vue'
import VModal from 'vue-js-modal'
import App from './App.vue'

createApp(App).use(VModal).mount('#app')
```

Styles are injected when the plugin loads. To ship the stylesheet yourself:

```js
import VModal from 'vue-js-modal/nocss'
import 'vue-js-modal/styles.css'
```

## Composition API

`useModal()` returns the same API as `this.$modal`:

```vue
<script setup>
import { useModal } from 'vue-js-modal'

const modal = useModal()
const open = () => modal.show('hello')
</script>
```

## Nuxt

Nuxt 3 and 4 have a module:

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  modules: ['vue-js-modal/nuxt'],
  vueJsModal: {
    dialog: true // any plugin option
  }
})
```

It installs the plugin on the server and in the browser and adds the stylesheet to the page, so it is in the server-rendered HTML. `useModal()` is auto-imported, and `<Modal>`, `<VDialog>` and `$modal` work in every component.

- Options can also be given inline: `modules: [['vue-js-modal/nuxt', { dialog: true }]]`
- `css: false` leaves out the default stylesheet, for your own styles

When you import from the package yourself (`Modal`, `EscapeStrategy`), use `vue-js-modal/nocss`, so the styles are not added a second time:

```ts
import { EscapeStrategy } from 'vue-js-modal/nocss'
```

## SSR

The plugin is safe to install on the server: nothing touches `document` until a modal is shown in the browser. Modals are closed when the page is rendered, so they render nothing on the server and hydrate without mismatches. Outside Nuxt, use the no-CSS build and load the stylesheet with your page:

```js
import VModal from 'vue-js-modal/nocss'
import 'vue-js-modal/styles.css'
```

::: tip Builds in `dist/`

- `index.mjs` / `index.js`: ES module / UMD, injects CSS
- `index.nocss.mjs` / `index.nocss.js`: without CSS
- `styles.css`: the stylesheet
- `ssr.index.js`, `ssr.nocss.js`: kept from version 2, same as the UMD builds

:::
