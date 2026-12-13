import Vue from 'vue'
import VueJsModal from 'vue-js-modal'
import App from './App.vue'

Vue.use(VueJsModal, {
  dialog: true,
  dynamicDefaults: {
    draggable: true,
    adaptive: true
  }
})

new Vue({
  el: '#app',
  render: h => h(App)
})
