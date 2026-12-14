---
sidebarDepth: 2
---

# Properties

## Opening

#### `v-model` (`modelValue: Boolean`)

Whether the modal is open. Closing it with Escape, an overlay click or `$modal.hide()` sets it back to `false`. If `before-open` or `before-close` cancels, the value is set back to the modal's actual state.

```html
<modal v-model="open">…</modal>
```

---

#### `name: String`

The name to open and close the modal by, with `$modal.show(name)` and `$modal.hide(name)`. Optional with `v-model`.

---

#### `clickToClose: Boolean` `default: true`

Close the modal when the overlay is clicked. Also sets the default of `escape`.

---

#### `escape: String` `default: "close" if clickToClose, else "none"`

What the Escape key does while this modal is the top-most one:

- `close`: closes it (`before-close` can still cancel)
- `none`: nothing; modals underneath stay open too
- `pass`: nothing; the modal underneath handles Escape instead

The values are also exported as `EscapeStrategy` (`EscapeStrategy.Pass`, ...).

---

#### `reset: Boolean`

Restore the initial size and position each time the modal opens.

## Size and position

Sizes are pixels (`400`, `"400px"`), a percentage of the window (`"50%"`) or `"auto"`. Other CSS units such as `em` are not supported: the modal needs pixels to position, drag and resize itself.

#### `width: Number | String` `default: 600`

The width. `"auto"` sizes the modal to its content, and turns off resizing.

---

#### `height: Number | String` `default: 300`

The height. `"auto"` follows the content as it changes; combine it with `scrollable` for content that can be taller than the window.

---

#### `minWidth: Number` `default: 0`

The smallest width, in pixels, for resizing and `adaptive`.

---

#### `minHeight: Number` `default: 0`

The smallest height, in pixels, for resizing and `adaptive`.

---

#### `maxWidth: Number` `default: Infinity`

The largest width, in pixels. The window width applies when it is smaller.

---

#### `maxHeight: Number` `default: Infinity`

The largest height, in pixels. The window height applies when it is smaller.

---

#### `adaptive: Boolean`

Shrink the modal to fit the window when the window is smaller than the modal, within `minWidth` / `minHeight` and `maxWidth` / `maxHeight`.

---

#### `scrollable: Boolean`

With `height: "auto"`, let the user scroll through a modal that is taller than the window, instead of cutting it off. The page behind the modal does not scroll while it is open.

---

#### `shiftX: Number` `default: 0.5`

The horizontal position, from `0` (left edge) to `1` (right edge). `0.5` centers the modal.

---

#### `shiftY: Number` `default: 0.5`

The vertical position, from `0` (top edge) to `1` (bottom edge). `0.5` centers the modal.

## Dragging and resizing

#### `draggable: Boolean | String`

Let the user drag the modal within the window. A CSS selector limits dragging to a handle inside the modal; form fields stay usable either way.

```html
<modal name="editor" draggable=".editor-header">
  <div class="editor-header">Untitled document</div>
  <div class="editor-body">…</div>
</modal>
```

---

#### `resizable: Boolean`

Let the user resize the modal by its edges and corners. Not available with `width` or `height` set to `"auto"`.

---

#### `resizeEdges: Array<String>` `default: ['r', 'br', 'b', 'bl', 'l', 'tl', 't', 'tr']`

The edges and corners that have resize handles.

| Value | Handle       |
| ----- | ------------ |
| `r`   | right        |
| `br`  | bottom right |
| `b`   | bottom       |
| `bl`  | bottom left  |
| `l`   | left         |
| `tl`  | top left     |
| `t`   | top          |
| `tr`  | top right    |

---

#### `resizeIndicator: Boolean` `default: true`

Show the resize indicator in the bottom right corner of a resizable modal.

---

#### `centerResize: Boolean` `default: true`

Keep the modal centered while it is resized. With `false`, the opposite edge stays in place, as with a desktop window.

## Focus

#### `focusTrap: Boolean`

Keep Tab and Shift+Tab inside the modal: from the last focusable element, Tab moves to the first, and the other way round.

Focus moves into every modal when it opens, with or without `focusTrap`: to an element with `autofocus` inside it, otherwise to the modal box. When the modal closes, focus returns to the element that had it before, usually the button that opened the modal, unless focus has since moved outside the modal.

```html
<modal name="rename">
  <input v-model="title" autofocus />
</modal>
```

## Rendering

#### `teleport: String | Boolean` `default: "body"`

Where the modal is rendered, as a CSS selector. By default it is rendered at the end of `<body>`, so a parent with `transform`, `filter` or `overflow: hidden` cannot clip or misplace it. `false` renders it where it is declared.

---

#### `classes: String | Array`

Classes for the modal box (not the overlay).

---

#### `styles: String | Array | Object`

Inline styles for the modal box. Prefer `classes` where possible: string styles are converted to an object, which handles common declarations but not every CSS syntax.

---

#### `transition: String`

The name of the Vue `<Transition>` for the modal box. Define `NAME-enter-from`, `NAME-enter-active`, `NAME-leave-active` and `NAME-leave-to`:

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

The name of the Vue `<Transition>` for the overlay.

## Attributes

Attributes such as `class`, `id` or `data-*` on `<modal>` go on its container (`.vm--container`). `aria-label`, `aria-labelledby` and `aria-describedby` go on the modal box, which has `role="dialog"` and `aria-modal="true"`, so screen readers announce them:

```html
<modal name="settings" aria-labelledby="settings-title">
  <h2 id="settings-title">Settings</h2>
</modal>
```

`<v-dialog>` is labelled by its title, or by its text when it has no title.
