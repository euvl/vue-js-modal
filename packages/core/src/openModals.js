/**
 * Page-wide state shared by every modal instance.
 *
 * - The stack orders open modals so that Escape only reaches the top one.
 * - Scroll-lock holders make <body> stay locked while any scrollable modal
 *   is open, no matter which modal closes or is destroyed first.
 */
const BLOCK_SCROLL_CLASS = 'vm--block-scroll'

const stack = []
const scrollLockHolders = new Set()

export const pushOpenModal = modal => {
  removeOpenModal(modal)
  stack.push(modal)
}

export const removeOpenModal = modal => {
  const index = stack.indexOf(modal)

  if (index !== -1) {
    stack.splice(index, 1)
  }
}

export const isTopModal = modal => stack[stack.length - 1] === modal

/** The top-most open modal that `accepts`, or undefined. */
export const findTopModal = accepts => stack.findLast(accepts)

export const lockScroll = holder => {
  scrollLockHolders.add(holder)
  document.body.classList.add(BLOCK_SCROLL_CLASS)
}

export const unlockScroll = holder => {
  scrollLockHolders.delete(holder)

  if (scrollLockHolders.size === 0) {
    document.body.classList.remove(BLOCK_SCROLL_CLASS)
  }
}
