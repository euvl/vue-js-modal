const INPUT_NODE_NAMES = ['INPUT', 'TEXTAREA', 'SELECT']

export const createDivInBody = () => {
  const div = document.createElement('div')
  document.body.appendChild(div)

  return div
}

export const blurActiveElement = () => {
  if (
    typeof document !== 'undefined' &&
    document.activeElement &&
    document.activeElement.tagName !== 'BODY' &&
    document.activeElement.blur
  ) {
    document.activeElement.blur()
  }
}
// Different browsers handle innerWidth/clientWidth differently,
// this function tries to return the smallest width (assuming that it excludes
// scrollbar width)
export const windowWidthWithoutScrollbar = () => {
  const { innerWidth } = window
  const { clientWidth } = document.documentElement

  if (innerWidth && clientWidth) {
    return Math.min(innerWidth, clientWidth)
  }

  return clientWidth || innerWidth
}

export const stringStylesToObject = styles => {
  const lines = styles
    .split(';')
    .map(line => line.trim())
    .filter(Boolean)

  return lines.reduce((styles, line) => {
    // Split on the first colon only: values may contain colons (URLs).
    const index = line.indexOf(':')

    if (index === -1) {
      return styles
    }

    const key = line.slice(0, index).trim()
    const value = line.slice(index + 1).trim()

    return {
      ...styles,
      [key]: value
    }
  }, {})
}

export const isInput = element => {
  return element && INPUT_NODE_NAMES.indexOf(element.nodeName) !== -1
}

export const getTouchEvent = event => {
  return event.touches && event.touches.length > 0 ? event.touches[0] : event
}

/** null where ResizeObserver is missing (old browsers, SSR) */
export const createResizeObserver = callback =>
  typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(callback)

/**
 * Follows the pointer (mouse or touch) on window until it is released, so it
 * keeps working outside the element and outside the browser window.
 * move(point, event) gets clientX/clientY; returns a function that stops.
 */
export const trackPointer = ({ move, end }) => {
  const onMove = event => move(getTouchEvent(event), event)
  const onEnd = event => {
    stop()
    end?.(event)
  }
  const stop = () => {
    window.removeEventListener('mousemove', onMove)
    window.removeEventListener('touchmove', onMove)
    window.removeEventListener('mouseup', onEnd)
    window.removeEventListener('touchend', onEnd)
    window.removeEventListener('touchcancel', onEnd)
  }

  window.addEventListener('mousemove', onMove)
  // Not passive, so move() can preventDefault() page scrolling.
  window.addEventListener('touchmove', onMove, { passive: false })
  window.addEventListener('mouseup', onEnd)
  window.addEventListener('touchend', onEnd)
  // A touch taken over by the system (a gesture, a call) ends the drag too
  window.addEventListener('touchcancel', onEnd)

  return stop
}
