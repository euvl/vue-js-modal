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
import { inRange } from './numbers'

/** Resolves a px / % size against a viewport dimension. */
export const resolveSize = (size, viewportDimension) =>
  size.type === '%' ? (viewportDimension / 100) * size.value : size.value

/**
 * Clamps a size to [min, min(viewport, max)] when adaptive. min wins over
 * the viewport when they conflict.
 */
const fitAdaptive = (value, viewportDimension, min, max) =>
  inRange(min, Math.max(min, Math.min(viewportDimension, max)), value)

/** Pixel width of the modal. */
export const modalWidth = ({
  width,
  viewport,
  adaptive,
  minWidth,
  maxWidth
}) => {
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
 * CSS height for height "auto": capped at the viewport when adaptive and the
 * content is taller than it, otherwise "auto".
 */
export const autoHeightCss = ({
  renderedHeight,
  viewport,
  adaptive,
  minHeight
}) =>
  adaptive && renderedHeight >= viewport.height
    ? Math.max(minHeight, viewport.height) + 'px'
    : 'auto'

/** Free space the modal can move in. Never negative. */
const freeSpace = (viewport, width, height) => ({
  left: Math.max(viewport.width - width, 0),
  top: Math.max(viewport.height - height, 0)
})

/**
 * Top-left corner of the modal in px (integers). `top` is undefined for an
 * auto-height modal that has not been measured yet.
 */
export const modalPosition = ({
  viewport,
  width,
  height,
  isAutoHeight,
  shift,
  pivot
}) => {
  const max = freeSpace(viewport, width, height)

  const left = shift.left + pivot.x * max.left
  const top = shift.top + pivot.y * max.top

  return {
    left: parseInt(inRange(0, max.left, left)),
    top:
      !height && isAutoHeight ? undefined : parseInt(inRange(0, max.top, top))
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
 * Shift that keeps the edges opposite to the dragged handle fixed while the
 * modal grows by `growth` ({ width, height }). A centred modal grows on both
 * sides, so it moves by half the growth toward the dragged edge.
 */
export const resizeShift = ({ handle, growth, shift }) => {
  if (!isHandle(handle)) {
    console.error('Could not find resize direction')
    return shift
  }

  let { left, top } = shift

  if (growsRight.includes(handle)) left += 0.5 * growth.width
  if (growsLeft.includes(handle)) left -= 0.5 * growth.width
  if (growsDown.includes(handle)) top += 0.5 * growth.height
  if (growsUp.includes(handle)) top -= 0.5 * growth.height

  return { left, top }
}

/**
 * New modal size while a handle is dragged.
 *
 * Right/bottom edges follow the pointer's absolute position; left/top edges
 * grow by the pointer's movement since the previous event. The result is
 * clamped to [min, max]; callers include the window size in `max`.
 *
 * Returns null when the pointer is outside the viewport (ignored).
 */
export const resizedSize = ({
  handle,
  pointer,
  previousPointer,
  element,
  viewport,
  min,
  max
}) => {
  if (pointer.x > viewport.width || pointer.x < 0) return null
  if (pointer.y > viewport.height || pointer.y < 0) return null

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
    width: inRange(min.width, max.width, width),
    height: inRange(min.height, max.height, height)
  }
}
