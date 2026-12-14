import '@fontsource-variable/inter'
import { createApp } from 'vue'
import VueJsModal from 'vue-js-modal'
import App from './App.vue'

createApp(App)
  .use(VueJsModal, {
    dialog: true,
    drawer: true,
    dynamicDefaults: {
      draggable: true,
      adaptive: true
    }
  })
  .mount('#app')
