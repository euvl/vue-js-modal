import { describe, it, expect, afterEach, vi } from 'vitest'
import {
  inRange,
  generateId,
  createDivInBody,
  blurActiveElement,
  windowWidthWithoutScrollbar,
  stringStylesToObject,
  isInput,
  getTouchEvent,
  createResizeObserver
} from './index'
import { setViewport } from '@vue-js-modal/test-utils'

afterEach(() => {
  document.body.innerHTML = ''
})

describe('inRange', () => {
  it.each([
    [0, 10, 5, 5],
    [0, 10, -5, 0],
    [0, 10, 15, 10],
    [0, 10, 0, 0],
    [0, 10, 10, 10]
  ])('inRange(%d, %d, %d) === %d', (from, to, value, expected) => {
    expect(inRange(from, to, value)).toBe(expected)
  })

  // Characterizes an inverted range (from > to), which Modal hits when the
  // modal is wider than the viewport (maxLeft < 0). The lower bound wins for
  // values below it, the upper bound otherwise.
  it('with an inverted range, clamps below-from to from, else to to', () => {
    expect(inRange(0, -100, -50)).toBe(0)
    expect(inRange(0, -100, 10)).toBe(-100)
  })
})

describe('generateId', () => {
  it('returns increasing numeric strings', () => {
    const a = Number(generateId())
    const b = Number(generateId())
    expect(typeof generateId()).toBe('string')
    expect(b).toBe(a + 1)
  })
})

describe('createDivInBody', () => {
  it('appends a fresh div to body', () => {
    const div = createDivInBody()
    expect(div.tagName).toBe('DIV')
    expect(div.parentNode).toBe(document.body)
  })
})

describe('blurActiveElement', () => {
  it('blurs the focused element', () => {
    const input = document.createElement('input')
    document.body.appendChild(input)
    input.focus()
    expect(document.activeElement).toBe(input)

    blurActiveElement()

    expect(document.activeElement).toBe(document.body)
  })

  it('does nothing when body is active', () => {
    expect(() => blurActiveElement()).not.toThrow()
  })
})

describe('windowWidthWithoutScrollbar', () => {
  it('returns the smaller of innerWidth and clientWidth', () => {
    setViewport(1000, 800)
    Object.defineProperty(document.documentElement, 'clientWidth', {
      configurable: true,
      value: 985
    })
    expect(windowWidthWithoutScrollbar()).toBe(985)
  })

  it('falls back to innerWidth when clientWidth is 0', () => {
    setViewport(1000, 800)
    Object.defineProperty(document.documentElement, 'clientWidth', {
      configurable: true,
      value: 0
    })
    expect(windowWidthWithoutScrollbar()).toBe(1000)
  })
})

describe('stringStylesToObject', () => {
  it('splits declarations into an object', () => {
    expect(stringStylesToObject('color:red;padding:4px')).toEqual({
      color: 'red',
      padding: '4px'
    })
  })

  it('skips declarations without a colon', () => {
    expect(stringStylesToObject('color:red;bogus')).toEqual({ color: 'red' })
  })

  it('ignores empty declarations and surrounding whitespace', () => {
    expect(stringStylesToObject(' color:red ; ; ')).toEqual({ color: 'red' })
  })

  it('keeps values that contain a colon (e.g. URLs)', () => {
    expect(
      stringStylesToObject('background:url(https://example.com/a.png)')
    ).toEqual({ background: 'url(https://example.com/a.png)' })
  })

  it('trims whitespace around keys and values', () => {
    expect(stringStylesToObject('color: red')).toEqual({ color: 'red' })
  })
})

describe('isInput', () => {
  it.each(['input', 'textarea', 'select'])('is true for <%s>', tag => {
    expect(isInput(document.createElement(tag))).toBe(true)
  })

  it('is false for other elements and empty values', () => {
    expect(isInput(document.createElement('button'))).toBe(false)
    expect(isInput(null)).toBeFalsy()
  })
})

describe('getTouchEvent', () => {
  it('returns the first touch of a touch event', () => {
    const touch = { clientX: 1, clientY: 2 }
    expect(getTouchEvent({ touches: [touch] })).toBe(touch)
  })

  it('returns the event itself for mouse events / empty touch lists', () => {
    const mouse = { clientX: 1, clientY: 2 }
    expect(getTouchEvent(mouse)).toBe(mouse)
    const ended = { touches: [] }
    expect(getTouchEvent(ended)).toBe(ended)
  })
})

describe('createResizeObserver', () => {
  it('uses the native ResizeObserver', () => {
    const Native = vi.fn(function (callback) {
      this.callback = callback
    })
    vi.stubGlobal('ResizeObserver', Native)
    const callback = () => {}

    const observer = createResizeObserver(callback)

    expect(observer).toBeInstanceOf(Native)
    expect(observer.callback).toBe(callback)
    vi.unstubAllGlobals()
  })

  it('returns null where there is none (server, old jsdom)', () => {
    vi.stubGlobal('ResizeObserver', undefined)
    expect(createResizeObserver(() => {})).toBeNull()
    vi.unstubAllGlobals()
  })
})
