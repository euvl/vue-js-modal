import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import FocusTrap from './focusTrap'

const tab = (target, shiftKey = false) => {
  const event = new KeyboardEvent('keydown', {
    key: 'Tab',
    shiftKey,
    bubbles: true,
    cancelable: true
  })
  target.dispatchEvent(event)
  return event
}

let root

// Traps listen on the document: disable every one a test enabled
const traps = []
const trapFor = () => {
  const trap = new FocusTrap()
  traps.push(trap)
  return trap
}
afterEach(() => traps.splice(0).forEach(trap => trap.disable()))

beforeEach(() => {
  document.body.innerHTML = `
    <button id="outside">outside</button>
    <div id="root">
      <button id="first">first</button>
      <button disabled>disabled</button>
      <input id="middle" />
      <div tabindex="-1">not tabbable</div>
      <a id="last" href="#">last</a>
    </div>`
  root = document.getElementById('root')
})

describe('FocusTrap', () => {
  it('focuses the first focusable element on enable, skipping disabled and tabindex=-1', () => {
    const trap = trapFor()
    trap.enable(root)

    expect(trap.enabled()).toBe(true)
    expect(document.activeElement.id).toBe('first')
    expect(trap.elements.map(e => e.id)).toEqual(['first', 'middle', 'last'])
  })

  it('skips hidden inputs, tabindex=-1 and [hidden] content at the edges', () => {
    root.innerHTML = `
      <input type="hidden" />
      <button id="first">first</button>
      <button id="last">last</button>
      <button tabindex="-1">skip</button>
      <input type="hidden" />
      <div hidden><button>hidden</button></div>
    `
    const trap = trapFor()
    trap.enable(root)
    expect(document.activeElement.id).toBe('first')

    const last = root.querySelector('#last')
    last.focus()
    expect(tab(last).defaultPrevented).toBe(true)
    expect(document.activeElement.id).toBe('first')

    expect(tab(document.activeElement, true).defaultPrevented).toBe(true)
    expect(document.activeElement.id).toBe('last')
    trap.disable()
  })

  it('wraps Tab from the last element to the first', () => {
    const trap = trapFor()
    trap.enable(root)
    document.getElementById('last').focus()

    const event = tab(document.activeElement)

    expect(document.activeElement.id).toBe('first')
    expect(event.defaultPrevented).toBe(true)
  })

  it('wraps Shift+Tab from the first element to the last', () => {
    const trap = trapFor()
    trap.enable(root)

    const event = tab(document.activeElement, true)

    expect(document.activeElement.id).toBe('last')
    expect(event.defaultPrevented).toBe(true)
  })

  it('lets the browser handle Tab in the middle of the list', () => {
    const trap = trapFor()
    trap.enable(root)
    document.getElementById('middle').focus()

    expect(tab(document.activeElement).defaultPrevented).toBe(false)
    expect(tab(document.activeElement, true).defaultPrevented).toBe(false)
  })

  it('ignores keys other than Tab', () => {
    const trap = trapFor()
    trap.enable(root)
    document.getElementById('last').focus()

    const event = new KeyboardEvent('keydown', {
      key: 'Enter',
      bubbles: true,
      cancelable: true
    })
    document.activeElement.dispatchEvent(event)

    expect(document.activeElement.id).toBe('last')
    expect(event.defaultPrevented).toBe(false)
  })

  it('stops trapping after disable', () => {
    const trap = trapFor()
    trap.enable(root)
    trap.disable()
    document.getElementById('last').focus()

    expect(trap.enabled()).toBe(false)
    expect(tab(document.activeElement).defaultPrevented).toBe(false)
  })

  it('does nothing when enabled without a root', () => {
    const trap = trapFor()
    trap.enable(null)
    expect(trap.enabled()).toBe(false)
  })

  it('keeps focus in place on Tab when the root has no focusable elements', () => {
    root.innerHTML = '<p>text only</p>'
    const trap = trapFor()
    trap.enable(root)

    let event
    expect(() => (event = tab(root))).not.toThrow()
    expect(event.defaultPrevented).toBe(true)
  })

  it('wraps to an element added after enable() when it is now last', () => {
    const trap = trapFor()
    trap.enable(root)
    const late = document.createElement('button')
    late.id = 'late'
    root.appendChild(late)
    late.focus()

    tab(late)

    expect(document.activeElement.id).toBe('first')
  })

  it('disable() is safe to call when not enabled', () => {
    const trap = trapFor()
    expect(() => trap.disable()).not.toThrow()
  })

  it('includes elements added after enable()', () => {
    const trap = trapFor()
    trap.enable(root)
    const late = document.createElement('button')
    late.id = 'late'
    root.appendChild(late)
    document.getElementById('last').focus()

    // "last" is no longer last, so Tab should move on natively to "late"
    // instead of being wrapped back to "first".
    expect(tab(document.activeElement).defaultPrevented).toBe(false)
  })

  it('keeps focus that is already inside the root on enable', () => {
    document.getElementById('middle').focus()
    trapFor().enable(root)

    expect(document.activeElement.id).toBe('middle')
  })

  it('from the root itself, Tab enters at the first element and Shift+Tab at the last', () => {
    root.tabIndex = -1
    root.focus()
    const trap = trapFor()
    trap.enable(root)
    expect(document.activeElement).toBe(root)

    expect(tab(root).defaultPrevented).toBe(true)
    expect(document.activeElement.id).toBe('first')

    root.focus()
    expect(tab(root, true).defaultPrevented).toBe(true)
    expect(document.activeElement.id).toBe('last')
  })

  it('catches Tab after focus left the root (overlay click)', () => {
    const trap = trapFor()
    trap.enable(root)
    document.getElementById('outside').focus()

    expect(tab(document.getElementById('outside')).defaultPrevented).toBe(true)
    expect(document.activeElement.id).toBe('first')
    trap.disable()
  })

  it('only the newest trap handles Tab; disabling it hands over', () => {
    const other = document.createElement('div')
    other.innerHTML = '<button id="other">other</button>'
    document.body.appendChild(other)

    const below = trapFor()
    const above = trapFor()
    below.enable(root)
    above.enable(other)
    expect(document.activeElement.id).toBe('other')

    tab(document.body)
    expect(document.activeElement.id).toBe('other')

    above.disable()
    document.getElementById('outside').focus()
    tab(document.getElementById('outside'))
    expect(document.activeElement.id).toBe('first')
    below.disable()
  })

  it('leaves focus alone inside another dialog', () => {
    const dialog = document.createElement('div')
    dialog.setAttribute('role', 'dialog')
    dialog.innerHTML = '<button id="inner">inner</button>'
    document.body.appendChild(dialog)

    const trap = trapFor()
    trap.enable(root)
    document.getElementById('inner').focus()

    expect(tab(document.getElementById('inner')).defaultPrevented).toBe(false)
    expect(document.activeElement.id).toBe('inner')
    trap.disable()
  })
})
