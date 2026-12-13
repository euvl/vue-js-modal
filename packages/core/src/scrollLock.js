/**
 * <body> stays locked while any holder (a scrollable modal) holds the lock,
 * whichever of them closes or is destroyed first.
 */
const BLOCK_SCROLL_CLASS = 'vm--block-scroll'
const holders = new Set()

export const lock = holder => {
  holders.add(holder)
  document.body.classList.add(BLOCK_SCROLL_CLASS)
}

export const unlock = holder => {
  holders.delete(holder)

  if (holders.size === 0) {
    document.body.classList.remove(BLOCK_SCROLL_CLASS)
  }
}
