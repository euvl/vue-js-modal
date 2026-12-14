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

// open(name): a static modal or dialog, by name
api.open("x");
// @ts-expect-error: not a name or a component
api.open(42);

const strategy: EscapeStrategy = EscapeStrategy.Pass;
// @ts-expect-error: not a strategy
const wrong: EscapeStrategy = "sometimes";
const open: boolean = api.isOpen("x");

// <Modal> props, events and template ref
import { type ModalProps, type ModalExposed, type ModalSize } from "../index";

type Props = InstanceType<typeof Modal>["$props"];
const props: Props = {
  modelValue: true,
  "onUpdate:modelValue": (value: boolean) => value,
  teleport: "#modals",
  width: "50%",
  height: "auto",
  maxWidth: 800,
  draggable: ".handle",
  resizeEdges: ["r", "br"],
  escape: "pass",
  styles: { color: "red" },
  onClosed: (event: ModalEvent) => event.name,
  onResize: (event: ModalEvent) => event.size?.width,
};
const noTeleport: Props = { teleport: false };
// @ts-expect-error: not a size
const badSize: Props = { width: "wide" };
// @ts-expect-error: not an edge
const badEdge: Props = { resizeEdges: ["x"] };
// @ts-expect-error: not a strategy
const badEscape: Props = { escape: "sometimes" };
// @ts-expect-error: unknown prop
const unknownProp: Props = { colour: "red" };

const sizes: ModalSize[] = [300, "300", "300px", "50%", "auto"];

declare const modalRef: InstanceType<typeof Modal>;
modalRef.toggle(true, { id: 1 });
const isOpenNow: boolean = modalRef.isOpen;
const exposed: ModalExposed = modalRef;

type DialogP = InstanceType<typeof Dialog>["$props"];
const dialogProps: DialogP = { name: "confirm", html: false, onClosed: (e: ModalEvent) => e };
// @ts-expect-error: not a dialog prop
const badDialog: DialogP = { draggable: true };

// Dynamic modal props are checked too
api.show(Comp, {}, { width: "50%", class: "extra" });
// @ts-expect-error: not a size
api.show(Comp, {}, { width: "wide" });
const all: ModalProps = {};


// open(): typed props and result
const Confirm = defineComponent({
  props: { title: { type: String, required: true } },
  emits: { close: (ok: boolean) => true },
  setup: () => () => h("div"),
});
const Plain = defineComponent({ setup: () => () => h("div") });

async function opens() {
  const handle = api.open(Confirm, { title: "Delete?" }, { width: 400 });
  const ok: boolean | undefined = await handle;
  handle.close(true);
  const handleName: string = handle.name;
  // @ts-expect-error: wrong close value
  handle.close("yes");
  // @ts-expect-error: title is required
  api.open(Confirm);
  // @ts-expect-error: title is a string
  api.open(Confirm, { title: 1 });
  // @ts-expect-error: not a size
  api.open(Confirm, { title: "x" }, { width: "wide" });

  const plain = await api.open(Plain);
  const anything: unknown = plain;
}

// Interface-typed props objects are accepted (no index signature needed)
interface UserProps { userId: number }
declare const userProps: UserProps;
const sharedModalProps: ModalProps = { width: 400 };
api.show(Comp, userProps, sharedModalProps);
api.open(Plain, {}, sharedModalProps);
const withDefaults: VueJSModalOptions = { dynamicDefaults: sharedModalProps };

// <Drawer>
import { Drawer, type DrawerProps, type DrawerSide } from "../index";

type DrawerInstanceProps = InstanceType<typeof Drawer>["$props"];
const drawerProps: DrawerInstanceProps = {
  side: "left",
  size: "40%",
  resizable: true,
  lockScroll: false,
  name: "filters",
  modelValue: true,
  "onUpdate:modelValue": (value: boolean) => value,
  escape: "none",
  minWidth: 200,
  onClosed: (event: ModalEvent) => event.name,
};
const side: DrawerSide = "bottom";
const plainDrawer: DrawerProps = { side };
// @ts-expect-error: not a side
const badSide: DrawerProps = { side: "middle" };
// @ts-expect-error: the side places it
const placed: DrawerProps = { shiftX: 0.5 };
declare const drawerRef: InstanceType<typeof Drawer>;
drawerRef.toggle(true);
const drawerOpen: boolean = drawerRef.isOpen;

app.use(VueJSModal, { drawer: true, drawerComponentName: "AppDrawer" });
api.open(Comp, {}, { drawer: "left", size: 280 });
api.open(Comp, {}, { drawer: true });
api.show(Comp, {}, { drawer: "top" });
// @ts-expect-error: not a side
api.open(Comp, {}, { drawer: "middle" });

// Awaiting a dialog
import { type DialogButton, type DialogParams } from "../index";

async function confirmDelete() {
  const answer = await api.open("dialog", {
    title: "Delete?",
    buttons: [
      { title: "Cancel", value: false },
      { title: "Delete", value: true },
    ],
  });
  const ok: boolean | undefined = answer;

  const saved = api.open<string>("dialog", {
    buttons: [{ title: "Save", handler: (i, e, { close }) => close("done") }],
  });
  saved.close("now");
  const savedName: string = saved.name;

  // Any static modal, with any params
  api.open("login", { email: "a@b.c" });

  // @ts-expect-error: a button needs a title
  api.open("dialog", { buttons: [{ value: 1 }] });
}
const buttonList: DialogButton<number>[] = [{ title: "One", value: 1 }];
const dialogParams: DialogParams = { text: "Hi", class: "x" };

type DialogInstanceProps = InstanceType<typeof Dialog>["$props"];
const boundDialog: DialogInstanceProps = {
  modelValue: true,
  "onUpdate:modelValue": (value: boolean) => value,
  title: "T",
  text: "x",
  buttons: buttonList,
};
