import { watch } from 'vue'
import { Dom } from '@vue-js-modal/core'

const DRAGGING_CLASS = 'vm--dragging'

/**
 * Drags by `handle` (a ref to an element, or null while dragging is off).
 *
 *   accepts(event) -> boolean whether a press there starts a drag (optional)
 *   start() -> { left, top }  the shift when the drag begins
 *   move({ left, top })       the new shift
 *   end()                     on release
 *
 * Inputs inside the handle stay usable; text selection is off while dragging.
 */
export const useDraggable = (handle, { accepts, start, move, end }) => {
  let stopTracking = null

  const stop = () => {
    stopTracking?.()
    stopTracking = null
    document.documentElement.classList.remove(DRAGGING_CLASS)
  }

  const onPointerDown = event => {
    // Left button only (touch events have no button)
    if (event.button > 0 || Dom.isInput(event.target)) {
      return
    }

    if (accepts && !accepts(event)) {
      return
    }

    const from = Dom.getTouchEvent(event)
    const origin = start()

    stop()
    document.documentElement.classList.add(DRAGGING_CLASS)

    stopTracking = Dom.trackPointer({
      move(point, moveEvent) {
        // Stops page scrolling on touch. Not on release: on touch that
        // would cancel the tap, and buttons in the modal could not be used.
        moveEvent.preventDefault()
        move({
          left: origin.left + point.clientX - from.clientX,
          top: origin.top + point.clientY - from.clientY
        })
      },
      end() {
        stop()
        end?.()
      }
    })
  }

  watch(
    handle,
    (element, _, onCleanup) => {
      if (!element) {
        return
      }

      element.addEventListener('mousedown', onPointerDown)
      element.addEventListener('touchstart', onPointerDown, { passive: true })

      onCleanup(() => {
        stop()
        element.removeEventListener('mousedown', onPointerDown)
        element.removeEventListener('touchstart', onPointerDown)
      })
    },
    { immediate: true }
  )
}
