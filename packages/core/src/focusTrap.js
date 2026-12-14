const FOCUSABLE_ELEMENTS_QUERY =
  'button:not([disabled]), ' +
  'select:not([disabled]), ' +
  'a[href]:not([disabled]), ' +
  'area[href]:not([disabled]), ' +
  '[contentEditable=""]:not([disabled]), ' +
  '[contentEditable="true"]:not([disabled]), ' +
  '[contentEditable="TRUE"]:not([disabled]), ' +
  'textarea:not([disabled]), ' +
  'iframe:not([disabled]), ' +
  'input:not([disabled]), ' +
  'summary:not([disabled]), ' +
  '[tabindex]:not([tabindex="-1"])'

const isTabPressed = event => {
  return event.key === 'Tab' || event.keyCode === 9
}

const querySelectorAll = (element, selector) => {
  return [...(element.querySelectorAll(selector) || [])]
}

/** Matches the selector but can't take focus by Tab. */
const isSkipped = element =>
  element.tabIndex < 0 ||
  element.disabled === true ||
  (element.tagName === 'INPUT' && element.type === 'hidden') ||
  element.closest('[hidden]') !== null

const queryFocusableElements = element => {
  return querySelectorAll(element, FOCUSABLE_ELEMENTS_QUERY).filter(
    el => !isSkipped(el)
  )
}

const isFocused = element => {
  return element == document.activeElement
}

const isNothingFocused = () => {
  return !document.activeElement
}

/* Enabled traps, oldest first: only the newest one handles Tab */
const enabledTraps = []

class FocusTrap {
  constructor() {
    this.root = null

    this.onKeyDown = this.onKeyDown.bind(this)
    this.enable = this.enable.bind(this)
    this.disable = this.disable.bind(this)
    this.firstElement = this.firstElement.bind(this)
    this.lastElement = this.lastElement.bind(this)
  }

  /**
   * Queried on every access so content rendered after enable() (async
   * data, v-if) is part of the cycle.
   */
  get elements() {
    return this.root ? queryFocusableElements(this.root) : []
  }

  lastElement() {
    const { elements } = this
    return elements[elements.length - 1] || null
  }

  firstElement() {
    return this.elements[0] || null
  }

  onKeyDown(event) {
    if (
      !isTabPressed(event) ||
      enabledTraps[enabledTraps.length - 1] !== this
    ) {
      return
    }

    // Focus is in another modal (stacked without a trap): not ours to move.
    const dialog = document.activeElement?.closest?.('[role="dialog"]')
    if (dialog && dialog !== this.root) {
      return
    }

    const first = this.firstElement()
    const last = this.lastElement()

    // Nothing to cycle through: keep focus inside the modal.
    if (!first) {
      event.preventDefault()
      return
    }

    // Focus on the modal box itself (or outside it): Tab enters at the
    // start, Shift+Tab at the end, instead of leaving the modal.
    const active = document.activeElement
    if (active === this.root || !this.root.contains(active)) {
      const target = event.shiftKey ? last : first
      target.focus()
      event.preventDefault()
      return
    }

    // SHIFT + TAB
    if (event.shiftKey && isFocused(first)) {
      last.focus()
      event.preventDefault()
      return
    }

    // TAB
    if (isNothingFocused() || (!event.shiftKey && isFocused(last))) {
      first.focus()
      event.preventDefault()
      return
    }
  }

  enabled() {
    return !!this.root
  }

  enable(root) {
    if (!root) {
      return
    }

    this.root = root

    // Focus already inside (the modal moved it there): leave it.
    const firstElement = this.firstElement()

    if (firstElement && !root.contains(document.activeElement)) {
      firstElement.focus()
    }

    // On the document, not the root: Tab must be caught after focus left
    // the modal too (an overlay click moves it to <body>).
    enabledTraps.push(this)
    document.addEventListener('keydown', this.onKeyDown, true)
  }

  disable() {
    if (!this.root) {
      return
    }

    document.removeEventListener('keydown', this.onKeyDown, true)
    enabledTraps.splice(enabledTraps.indexOf(this), 1)
    this.root = null
  }
}

export default FocusTrap
