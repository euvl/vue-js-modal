import Vue, { ComponentOptions } from "vue";
import VueJSModal, { VueJSModalOptions } from "../index";

Vue.use(VueJSModal);
Vue.use<VueJSModalOptions>(VueJSModal, {
  componentName: "another-modal-name",
  dialog: false
});

const vm = new Vue({
  template: `<vue-modal name="awesome-modal"></vue-modal>`
}).$mount("#app");

vm.$modal.show("awesome-modal");
vm.$modal.hide("awesome-modal", { customeEvent: "customEventParam" });
vm.$modal.toggle("awesome-modal");

// Dynamic modals: (component, props, modalProps, events, slots)
vm.$modal.show({ template: "<div/>" }, { text: "hi" }, { height: "auto" });
vm.$modal.show(
  { template: "<div/>" },
  {},
  { name: "dynamic" },
  { closed: () => {} },
  { default: () => [] }
);

// Named exports
import { Modal, Dialog, version } from "../index";
const components: ComponentOptions<Vue>[] = [Modal, Dialog];
const v: string = version;
