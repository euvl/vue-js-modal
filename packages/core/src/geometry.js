/**
 * Modal sizing and positioning, independent of any framework.
 *
 * Terms
 *   viewport   { width, height } of the window, scrollbar excluded
 *   size       { value, type } as parsed from a prop: type is 'px', '%' or 'auto'
 *   shift      { left, top } px offset added by dragging / resizing
 *   pivot      { x, y } in [0, 1]: where the modal sits in the free space
 *              (0.5, 0.5 = centred)
 */
/**
 * Clamps value to [from, to]. With an inverted range (from > to) values
 * below `from` become `from`, everything else `to`.
 */
export const inRange = (from, to, value) => {
  return value < from ? from : value > to ? to : value
}

/** Resolves a px / % size against a viewport dimension. */
export const resolveSize = (size, viewportDimension) =>
  size.type === '%' ? (viewportDimension / 100) * size.value : size.value

/**
 * Clamps a size to [min, min(viewport, max)] when adaptive. min wins over
 * the viewport when they conflict.
 */
const fitAdaptive = (value, viewportDimension, min, max) =>
  inRange(min, Math.max(min, Math.min(viewportDimension, max)), value)

/**
 * Pixel width of the modal. For width "auto" this is the measured
 * (rendered) width.
 */
export const modalWidth = ({
  width,
  renderedWidth = 0,
  viewport,
  adaptive,
  minWidth,
  maxWidth
}) => {
  if (width.type === 'auto') {
    return renderedWidth
  }

  const value = resolveSize(width, viewport.width)

  return adaptive
    ? fitAdaptive(value, viewport.width, minWidth, maxWidth)
    : value
}

/**
 * Pixel height of the modal. For height "auto" this is the measured
 * (rendered) height.
 */
export const modalHeight = ({
  height,
  renderedHeight,
  viewport,
  adaptive,
  minHeight,
  maxHeight
}) => {
  if (height.type === 'auto') {
    return renderedHeight
  }

  const value = resolveSize(height, viewport.height)

  return adaptive
    ? fitAdaptive(value, viewport.height, minHeight, maxHeight)
    : value
}

/**
 * CSS max-height for height "auto": the viewport (or minHeight, if larger)
 * when adaptive, otherwise none. Never for a scrollable modal: it grows
 * past the window and the container scrolls (#674).
 *
 * A max-height rather than a fixed height keeps the element content-sized,
 * so it shrinks again when the content does and the measured size never
 * feeds back into the cap.
 */
export const autoMaxHeight = ({
  viewport,
  adaptive,
  minHeight,
  scrollable = false
}) =>
  adaptive && !scrollable
    ? Math.max(minHeight, viewport.height) + 'px'
    : undefined

/** Free space the modal can move in. Never negative. */
const freeSpace = (viewport, width, height) => ({
  left: Math.max(viewport.width - width, 0),
  top: Math.max(viewport.height - height, 0)
})

/**
 * Top-left corner of the modal in px (integers). `left` / `top` are
 * undefined for an auto-width / auto-height modal not measured yet.
 */
export const modalPosition = ({
  viewport,
  width,
  height,
  isAutoHeight,
  isAutoWidth = false,
  shift,
  pivot
}) => {
  const max = freeSpace(viewport, width, height)

  const left = shift.left + pivot.x * max.left
  const top = shift.top + pivot.y * max.top

  // Math.floor, not parseInt: parseInt(5e-7) is 5 (it parses the string).
  return {
    left:
      !width && isAutoWidth
        ? undefined
        : Math.floor(inRange(0, max.left, left)),
    top:
      !height && isAutoHeight ? undefined : Math.floor(inRange(0, max.top, top))
  }
}

/**
 * Returns the shift that keeps the modal inside the viewport, e.g. after a
 * drag or a window resize. An in-bounds shift is returned unchanged.
 */
export const clampShift = ({ viewport, width, height, shift, pivot }) => {
  const max = freeSpace(viewport, width, height)

  const left = shift.left + pivot.x * max.left
  const top = shift.top + pivot.y * max.top

  return {
    left: shift.left - (left - inRange(0, max.left, left)),
    top: shift.top - (top - inRange(0, max.top, top))
  }
}

/** Resize handles. Values match the Resizer's CSS class names. */
export const Handle = {
  Top: 'vue-modal-top',
  Bottom: 'vue-modal-bottom',
  Left: 'vue-modal-left',
  Right: 'vue-modal-right',
  TopLeft: 'vue-modal-topLeft',
  TopRight: 'vue-modal-topRight',
  BottomLeft: 'vue-modal-bottomLeft',
  BottomRight: 'vue-modal-bottomRight'
}

const growsRight = [Handle.Right, Handle.TopRight, Handle.BottomRight]
const growsLeft = [Handle.Left, Handle.TopLeft, Handle.BottomLeft]
const growsDown = [Handle.Bottom, Handle.BottomLeft, Handle.BottomRight]
const growsUp = [Handle.Top, Handle.TopLeft, Handle.TopRight]

const isHandle = handle => Object.values(Handle).includes(handle)

/**
 * The dimensions a handle changes: an edge changes one, a corner both.
 * The other dimension keeps its own size (a "100%" height stays relative
 * to the window while the width is dragged).
 */
export const resizedAxes = handle => ({
  width: growsRight.includes(handle) || growsLeft.includes(handle),
  height: growsDown.includes(handle) || growsUp.includes(handle)
})

/**
 * Shift that keeps the edges opposite to the dragged handle fixed while the
 * modal grows by `growth` ({ width, height }).
 *
 * The left edge sits at shift + pivot * (viewport - width), so growing by d
 * moves it by -pivot * d. Keeping it fixed needs +pivot * d; keeping the
 * right edge fixed needs -(1 - pivot) * d. A centred modal (pivot 0.5)
 * moves by half the growth.
 */
export const resizeShift = ({
  handle,
  growth,
  shift,
  pivot = { x: 0.5, y: 0.5 }
}) => {
  if (!isHandle(handle)) {
    console.error('Could not find resize direction')
    return shift
  }

  let { left, top } = shift

  if (growsRight.includes(handle)) left += pivot.x * growth.width
  if (growsLeft.includes(handle)) left -= (1 - pivot.x) * growth.width
  if (growsDown.includes(handle)) top += pivot.y * growth.height
  if (growsUp.includes(handle)) top -= (1 - pivot.y) * growth.height

  return { left, top }
}

/** The pointer, held inside the viewport. */
export const clampPointer = (pointer, viewport) => ({
  x: inRange(0, viewport.width, pointer.x),
  y: inRange(0, viewport.height, pointer.y)
})

/**
 * New modal size while a handle is dragged.
 *
 * Right/bottom edges follow the pointer's absolute position; left/top edges
 * grow by the pointer's movement since the previous event. The result is
 * clamped to [min, max]; callers include the window size in `max`.
 *
 * A pointer outside the viewport counts as being on its edge, so resizing
 * carries on while the mouse is outside the window. Pass the clamped
 * pointer back as `previousPointer` (see clampPointer).
 */
export const resizedSize = ({
  handle,
  pointer: rawPointer,
  previousPointer,
  element,
  viewport,
  min,
  max
}) => {
  const pointer = clampPointer(rawPointer, viewport)

  let width = element.width
  let height = element.height

  if (growsRight.includes(handle)) width = pointer.x - element.left
  if (growsLeft.includes(handle))
    width = element.width + (previousPointer.x - pointer.x)
  if (growsDown.includes(handle)) height = pointer.y - element.top
  if (growsUp.includes(handle))
    height = element.height + (previousPointer.y - pointer.y)

  if (!isHandle(handle)) {
    console.error('Incorrrect/no resize direction.')
    width = pointer.x
    height = pointer.y
  }

  return {
    // min wins over max (a viewport smaller than minWidth), as in fitAdaptive
    width: inRange(min.width, Math.max(min.width, max.width), width),
    height: inRange(min.height, Math.max(min.height, max.height), height)
  }
}
