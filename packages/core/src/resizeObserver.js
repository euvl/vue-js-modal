/**
 * Native ResizeObserver, looked up when used (not at import) so the module
 * is safe to load during server rendering.
 */
export const createResizeObserver = callback =>
  typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(callback)
