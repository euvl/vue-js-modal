# Installation

```bash
npm install vue-js-modal
```

Works with Vue 2.6 and 2.7.

## Client

```js
import Vue from 'vue'
import VModal from 'vue-js-modal'

Vue.use(VModal)
```

Styles are injected when the plugin loads. To ship the stylesheet yourself:

```js
import VModal from 'vue-js-modal/dist/index.nocss.js'
import 'vue-js-modal/dist/styles.css'
```

## SSR

The `ssr.*` builds are safe to import on the server. With Nuxt 2, register a plugin:

```js
// nuxt.config.js
export default {
  plugins: ['~/plugins/vue-js-modal.js']
}
```

```js
// plugins/vue-js-modal.js
import Vue from 'vue'
import VModal from 'vue-js-modal/dist/ssr.nocss'
import 'vue-js-modal/dist/styles.css'

Vue.use(VModal)

export default function (_, inject) {
  inject('modal', Vue.prototype.$modal)
}
```

::: tip Builds in `dist/`

- `index.js`: client build, injects CSS
- `index.nocss.js`: client build without CSS
- `ssr.index.js`: SSR build, injects CSS in the browser
- `ssr.nocss.js`: SSR build without CSS
- `styles.css`: the stylesheet

:::
