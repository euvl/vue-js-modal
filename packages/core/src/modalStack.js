import { EscapeStrategy } from './escape'

/**
 * Open modals, oldest first. One keyup listener (while any modal is open)
 * hands Escape to the top-most modal that does not pass it on, so stacked
 * modals close one at a time.
 *
 * Entries: { escape: () => EscapeStrategy, close: () => void }
 */
const stack = []

const onKeyUp = event => {
  if (event.key !== 'Escape' && event.which !== 27) {
    return
  }

  const target = top(entry => entry.escape() !== EscapeStrategy.Pass)

  if (target?.escape() === EscapeStrategy.Close) {
    target.close()
  }
}

export const push = entry => {
  remove(entry)
  stack.push(entry)

  if (stack.length === 1) {
    window.addEventListener('keyup', onKeyUp)
  }
}

export const remove = entry => {
  const index = stack.indexOf(entry)

  if (index === -1) {
    return
  }

  stack.splice(index, 1)

  if (stack.length === 0) {
    window.removeEventListener('keyup', onKeyUp)
  }
}

/** The top-most entry that `accepts` (any by default), or undefined */
export const top = (accepts = () => true) => stack.findLast(accepts)
