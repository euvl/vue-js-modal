import { describe, it, expect, afterEach, vi } from 'vitest'
import { ModalStack, ScrollLock, EscapeStrategy } from './index'

const escape = () =>
  window.dispatchEvent(new KeyboardEvent('keyup', { key: 'Escape' }))

const entries = []
const entry = strategy => {
  const e = { escape: () => strategy, close: vi.fn() }
  entries.push(e)
  return e
}

afterEach(() => {
  entries.splice(0).forEach(ModalStack.remove)
})

describe('ModalStack', () => {
  it('Escape closes only the top-most entry', () => {
    const below = entry(EscapeStrategy.Close)
    const above = entry(EscapeStrategy.Close)
    ModalStack.push(below)
    ModalStack.push(above)

    escape()

    expect(above.close).toHaveBeenCalledTimes(1)
    expect(below.close).not.toHaveBeenCalled()
  })

  it('"none" swallows Escape, "pass" hands it down', () => {
    const below = entry(EscapeStrategy.Close)
    const none = entry(EscapeStrategy.None)
    ModalStack.push(below)
    ModalStack.push(none)
    escape()
    expect(below.close).not.toHaveBeenCalled()

    ModalStack.remove(none)
    ModalStack.push(entry(EscapeStrategy.Pass))
    escape()
    expect(below.close).toHaveBeenCalledTimes(1)
  })

  it('ignores other keys and listens only while something is open', () => {
    const add = vi.spyOn(window, 'addEventListener')
    const remove = vi.spyOn(window, 'removeEventListener')
    const only = entry(EscapeStrategy.Close)

    ModalStack.push(only)
    window.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter' }))
    expect(only.close).not.toHaveBeenCalled()

    ModalStack.remove(only)
    escape()
    expect(only.close).not.toHaveBeenCalled()
    expect(add.mock.calls.filter(([type]) => type === 'keyup')).toHaveLength(1)
    expect(remove.mock.calls.filter(([type]) => type === 'keyup')).toHaveLength(
      1
    )
    add.mockRestore()
    remove.mockRestore()
  })

  it('push moves an entry to the top; top() finds by predicate', () => {
    const a = entry(EscapeStrategy.Close)
    const b = entry(EscapeStrategy.Pass)
    ModalStack.push(a)
    ModalStack.push(b)
    ModalStack.push(a)

    expect(ModalStack.top()).toBe(a)
    expect(ModalStack.top(e => e.escape() === EscapeStrategy.Pass)).toBe(b)
  })
})

describe('ModalStack, keys', () => {
  it('ignores Escape that ends an IME composition', () => {
    const e = entry(EscapeStrategy.Close)
    ModalStack.push(e)

    window.dispatchEvent(
      new KeyboardEvent('keyup', { key: 'Escape', isComposing: true })
    )
    expect(e.close).not.toHaveBeenCalled()

    escape()
    expect(e.close).toHaveBeenCalledTimes(1)
  })

  it('top() finds the newest matching entry', () => {
    const a = entry(EscapeStrategy.Close)
    const b = entry(EscapeStrategy.Pass)
    ModalStack.push(a)
    ModalStack.push(b)

    expect(ModalStack.top()).toBe(b)
    expect(ModalStack.top(x => x === a)).toBe(a)
    expect(ModalStack.top(() => false)).toBeUndefined()
  })
})

describe('ScrollLock', () => {
  it('keeps <body> locked until every holder has let go', () => {
    const locked = () => document.body.classList.contains('vm--block-scroll')
    ScrollLock.lock('a')
    ScrollLock.lock('b')
    ScrollLock.unlock('a')
    expect(locked()).toBe(true)
    ScrollLock.unlock('b')
    expect(locked()).toBe(false)
  })
})
