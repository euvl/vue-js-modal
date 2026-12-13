/**
 * What a modal does when Escape is pressed while it is the top-most one.
 *
 * - Close: close the modal (through before-close, so it can be cancelled).
 * - None:  ignore it; modals underneath do not react either.
 * - Pass:  ignore it and let the next modal underneath handle it.
 */
export const EscapeStrategy = Object.freeze({
  Close: 'close',
  None: 'none',
  Pass: 'pass'
})
