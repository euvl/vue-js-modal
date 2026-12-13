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

## SSR

The plugin is safe to install on the server: nothing touches `document` until a modal is shown in the browser. With Nuxt, register a plugin and load the stylesheet:

```js
// plugins/vue-js-modal.js
import VModal from 'vue-js-modal/nocss'
import 'vue-js-modal/styles.css'

export default defineNuxtPlugin(nuxtApp => {
  nuxtApp.vueApp.use(VModal)
})
```

::: tip Builds in `dist/`

- `index.mjs` / `index.js`: ES module / UMD, injects CSS
- `index.nocss.mjs` / `index.nocss.js`: without CSS
- `styles.css`: the stylesheet
- `ssr.index.js`, `ssr.nocss.js`: kept from version 2, same as the UMD builds

:::
