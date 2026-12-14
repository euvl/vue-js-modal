---
sidebarDepth: 2
---

# Properties

## Properties

#### `name: String`

Name to open and close the modal by, with `$modal.show(name)` and `$modal.hide(name)`. Optional when you use `v-model`.

---

#### `v-model` (`modelValue: Boolean`)

Whether the modal is open. Closing it by Escape, an overlay click or `$modal.hide()` sets it back to `false`, and a cancelled `before-open` / `before-close` puts it back.

```html
<modal v-model="open">Hello!</modal>
```

---

#### `teleport: String | Boolean` `default: "body"`

Where the modal is rendered, as a CSS selector. By default it goes to the end of `<body>`, so a parent with `transform`, `filter` or `overflow: hidden` can't clip or misplace it. `false` renders it where it is declared.

Attributes such as `class` on `<modal>` go to its container (`.vm--container`).

---

#### `resizable: Boolean`

Enables resizing of the modal.

---

#### `resizeEdges: Array<String>` `default: ['r', 'br', 'b', 'bl', 'l', 'tl', 't', 'tr']`

Can contain an array with the edges on which you want the modal to be able to resize on.

| string | corner       |
| ------ | ------------ |
| r      | right        |
| br     | bottom right |
| b      | bottom       |
| bl     | bottom left  |
| l      | left         |
| tl     | top left     |
| t      | top          |
| tr     | top right    |

---

#### `resizeIndicator: Boolean` `default: true`

Enables the resize triangle at the bottom right of a modal when Resizable is enabled.

---

#### `centerResize: Boolean` `default: true`

Enables automatic centering of the modal when resizing, if disabled modals will resize and remain in a fixed position similar to how Windows applications are resized.

---

#### `adaptive: Boolean`

Enable responsive behavior, modal will try to adapt to the screen size when possible. Properties `maxHeight`, `maxWidth`, `minHeight`, `minWidth` can set the boundaries for the automatic resizing.

---

#### `draggable: Boolean | String`

Allows dragging the modal within the boundaries of the screen.

Draggable property can accept string parameter - a CSS selector to **an element which will be used as a "handler" for dragging**.

```html
<modal name="bar" draggable=".window-header">
  <div class="window-header">DRAG ME HERE</div>
  <div>Example</div>
</modal>
```

---

#### `scrollable: Boolean`

Enables scroll within the modal when the height of the modal is greater than the screen.

::: warning Note
This feature only works when `height` is set to `"auto"`
:::

::: details Show me some gifs
Auto height

<p align="center">
  <img src="https://media.giphy.com/media/xUPGGpEV00RDDDeiuk/giphy.gif">
</p>

Scrollable content & auto height

<p align="center">
  <img src="https://media.giphy.com/media/xUn3CfwfH3ISuf4mxq/giphy.gif">
</p>

:::

---

#### `focusTrap: Boolean`

Keeps Tab and Shift+Tab inside the modal: from the last focusable element Tab goes back to the first, and the other way round.

Focus moves into every modal when it opens, with or without `focusTrap`: to an element with `autofocus` inside it, otherwise to the modal box. When the modal closes, focus goes back to what had it before (the button that opened it), unless focus has since moved somewhere outside the modal.

```html
<modal name="rename">
  <input v-model="title" autofocus />
</modal>
```

---

#### `reset: Boolean`

Resets position and size before showing

---

#### `clickToClose: Boolean` `default: true`

If set to `false`, it will not be possible to close modal by clicking on the background or by pressing Esc key.

---

#### `escape: String` `default: "close" if clickToClose, else "none"`

What Escape does while this modal is the top-most one:

- `close`: closes it (`before-close` can still cancel)
- `none`: nothing; modals underneath stay open too
- `pass`: nothing; the modal underneath handles Escape instead

The values are also exported as `EscapeStrategy` (`EscapeStrategy.Pass`, ...).

---

#### `transition: String`

CSS transition applied to the modal window. It is a Vue `<Transition>` name, so define `NAME-enter-from`, `NAME-enter-active`, `NAME-leave-active` and `NAME-leave-to`:

```css
.pop-enter-active,
.pop-leave-active {
  transition: transform 0.3s;
}
.pop-enter-from,
.pop-leave-to {
  transform: scale(0.9);
}
```

---

#### `overlayTransition: String`

CSS transition applied to the overlay (background).

---

#### `classes: String | Array`

List of class that will be applied to the modal window (not overlay, just the box).

---

#### `styles: String | Array | Object`

Style that will be applied to the modal window.

::: warning Note
To be able to support string definition of styles there are some hacks in place.

Vue.js does not allow merging string css definition with an object/array style definition. There are very few cases where you might need to use this property, but if you do - write tests :)
:::

---

#### `width: String | Number` `default: 600`

Width in pixels or percents (50, "50px", "50%").

Supported string values are `<number>%`, `<number>px` and `auto` (sized to the content; not resizable)

::: warning Note
This is not CSS size value, it does not support `em`, `pem`, etc. Plugin requires pixels to recalculate position and size for draggable, resaziable modal.
If you need to use more value types, please consider contributing to the parser [here](https://github.com/euvl/vue-js-modal/blob/master/src/utils/parser.js).
:::

---

#### `height: String | Number` `default: 300`

Height in pixels or percents (50, "50px", "50%") or `"auto"`.

Supported string values are `<number>%`, `<number>px` and `auto`. Setting height to `"auto"` makes it automatically change the height when the content size changes (this works well with `scrollable` feature).

::: warning Note
This is not CSS size value, it does not support `em`, `pem`, etc. Plugin requires pixels to recalculate position and size for draggable, resaziable modal.
If you need to use more value types, please consider contributing to the parser [here](https://github.com/euvl/vue-js-modal/blob/master/src/utils/parser.js).
:::

---

#### `minWidth: Number (pixels)` `default: 0`

The minimum width to which modal can be resized.

---

#### `minHeight: Number (pixels)` `default: 0`

The minimum height to which modal can be resized.

---

#### `maxWidth: Number (pixels)` `default: Infinity`

The maximum width of the modal (if the value is greater than window width, window width will be used instead.

---

#### `maxHeight: Number (pixels)` `default: Infinity`

The maximum height of the modal (if the value is greater than window height, window height will be used instead.

---

#### `shiftX: Number (between 0 and 1.0)` `default: 0.5`

Horizontal position in `%`, default is `0.5` (meaning that modal box will be in the middle (50% from left) of the window

---

#### `shiftY: Number (between 0 and 1.0)` `default: 0.5`

Vertical position in `%`, default is `0.5` (meaning that modal box will be in the middle (50% from top) of the window.

---

## Accessibility

The modal box has `role="dialog"` and `aria-modal="true"`. Give it a name that screen readers announce with `aria-label` or `aria-labelledby`; `aria-describedby` adds a description. These go on the dialog element, other attributes on the container:

```html
<modal name="settings" aria-labelledby="settings-title">
  <h2 id="settings-title">Settings</h2>
</modal>
```

`<v-dialog>` is named by its title (or its text when there is none) on its own.

## Example

```vue
<template>
  <modal name="example" :width="300" :height="300" :adaptive="true">
    Hello, Properties!
  </modal>
</template>
<script>
export default {
  name: 'ExampleModal'
}
</script>
```
