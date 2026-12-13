/**
 * Framework-free DOM helpers for tests (jsdom).
 */

/**
 * Pins the viewport so geometry assertions are deterministic.
 * jsdom reports documentElement.clientWidth as 0 by default.
 */
export const setViewport = (width, height) => {
  Object.defineProperty(window, 'innerWidth', {
    configurable: true,
    value: width
  })
  Object.defineProperty(window, 'innerHeight', {
    configurable: true,
    value: height
  })
  Object.defineProperty(document.documentElement, 'clientWidth', {
    configurable: true,
    value: width
  })
}

export const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))

/**
 * Lets CSS transitions run to completion. jsdom has no transitions, so each
 * phase ends on the next animation frame; a few rounds of microtasks +
 * frames cover enter/leave for both overlay and modal.
 */
export const settle = async (rounds = 6) => {
  for (let i = 0; i < rounds; i++) {
    await Promise.resolve()
    await sleep(20)
  }
}

export const keyup = (target, which, key) => {
  const event = new KeyboardEvent('keyup', { key, bubbles: true })
  Object.defineProperty(event, 'which', { value: which })
  target.dispatchEvent(event)
}

export const mouse = (target, type, clientX, clientY) =>
  target.dispatchEvent(
    new MouseEvent(type, { clientX, clientY, bubbles: true, cancelable: true })
  )

/** jsdom's TouchEvent rejects plain objects as touches; fake the shape. */
export const touch = (target, type, clientX, clientY) => {
  const event = new Event(type, { bubbles: true, cancelable: true })
  event.touches = type === 'touchend' ? [] : [{ clientX, clientY }]
  target.dispatchEvent(event)
}
