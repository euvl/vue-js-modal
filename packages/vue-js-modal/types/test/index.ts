import { createApp, defineComponent, h, type Component } from "vue";
import VueJSModal, {
  useModal,
  Modal,
  Dialog,
  version,
  EscapeStrategy,
  type ModalApi,
  type ModalEvent,
  type VueJSModalOptions,
} from "../index";

const app = createApp({});
app.use(VueJSModal);
const options: VueJSModalOptions = {
  componentName: "AnotherModal",
  dialog: true,
  dialogComponentName: "AnotherDialog",
  dynamicDefaults: { draggable: true },
};
app.use(VueJSModal, options);

const Comp = defineComponent({
  mounted() {
    this.$modal.show("awesome-modal");
    this.$modal.show("awesome-modal", { id: 1 });
    this.$modal.hide("awesome-modal", { reason: "done" });
    this.$modal.toggle("awesome-modal");
    this.$modal.hideAll();

    // Dynamic: (component, props, modalProps, events, slots)
    this.$modal.show(Comp, { text: "hi" }, { height: "auto" });
    this.$modal.show(
      { render: () => h("div") },
      {},
      { name: "dynamic" },
      { closed: (event: ModalEvent) => event.name },
      { default: () => [h("p", "slot")] }
    );
  },
});

const api: ModalApi = useModal();
const name: string = api.context.componentName;
const components: Component[] = [Modal, Dialog];
const v: string = version;

// @ts-expect-error: unknown method
api.open("x");

const strategy: EscapeStrategy = EscapeStrategy.Pass;
// @ts-expect-error: not a strategy
const wrong: EscapeStrategy = "sometimes";
const open: boolean = api.isOpen("x");
