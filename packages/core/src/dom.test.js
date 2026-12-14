import { describe, it, expect, afterEach, vi } from 'vitest'
import { Dom } from './index'
import { setViewport } from '@vue-js-modal/test-utils'

afterEach(() => {
  document.body.innerHTML = ''
})

describe('createDivInBody', () => {
  it('appends a fresh div to body', () => {
    const div = Dom.createDivInBody()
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

    Dom.blurActiveElement()

    expect(document.activeElement).toBe(document.body)
  })

  it('does nothing when body is active', () => {
    expect(() => Dom.blurActiveElement()).not.toThrow()
  })
})

describe('windowWidthWithoutScrollbar', () => {
  it('returns the smaller of innerWidth and clientWidth', () => {
    setViewport(1000, 800)
    Object.defineProperty(document.documentElement, 'clientWidth', {
      configurable: true,
      value: 985
    })
    expect(Dom.windowWidthWithoutScrollbar()).toBe(985)
  })

  it('falls back to innerWidth when clientWidth is 0', () => {
    setViewport(1000, 800)
    Object.defineProperty(document.documentElement, 'clientWidth', {
      configurable: true,
      value: 0
    })
    expect(Dom.windowWidthWithoutScrollbar()).toBe(1000)
  })
})

describe('stringStylesToObject', () => {
  it('splits declarations into an object', () => {
    expect(Dom.stringStylesToObject('color:red;padding:4px')).toEqual({
      color: 'red',
      padding: '4px'
    })
  })

  it('skips declarations without a colon', () => {
    expect(Dom.stringStylesToObject('color:red;bogus')).toEqual({
      color: 'red'
    })
  })

  it('ignores empty declarations and surrounding whitespace', () => {
    expect(Dom.stringStylesToObject(' color:red ; ; ')).toEqual({
      color: 'red'
    })
  })

  it('keeps values that contain a colon (e.g. URLs)', () => {
    expect(
      Dom.stringStylesToObject('background:url(https://example.com/a.png)')
    ).toEqual({ background: 'url(https://example.com/a.png)' })
  })

  it('trims whitespace around keys and values', () => {
    expect(Dom.stringStylesToObject('color: red')).toEqual({ color: 'red' })
  })
})

describe('isInput', () => {
  it.each(['input', 'textarea', 'select'])('is true for <%s>', tag => {
    expect(Dom.isInput(document.createElement(tag))).toBe(true)
  })

  it('is false for other elements and empty values', () => {
    expect(Dom.isInput(document.createElement('button'))).toBe(false)
    expect(Dom.isInput(null)).toBeFalsy()
  })
})

describe('getTouchEvent', () => {
  it('returns the first touch of a touch event', () => {
    const touch = { clientX: 1, clientY: 2 }
    expect(Dom.getTouchEvent({ touches: [touch] })).toBe(touch)
  })

  it('returns the event itself for mouse events / empty touch lists', () => {
    const mouse = { clientX: 1, clientY: 2 }
    expect(Dom.getTouchEvent(mouse)).toBe(mouse)
    const ended = { touches: [] }
    expect(Dom.getTouchEvent(ended)).toBe(ended)
  })
})

describe('createResizeObserver', () => {
  it('uses the native ResizeObserver', () => {
    const Native = vi.fn(function (callback) {
      this.callback = callback
    })
    vi.stubGlobal('ResizeObserver', Native)
    const callback = () => {}

    const observer = Dom.createResizeObserver(callback)

    expect(observer).toBeInstanceOf(Native)
    expect(observer.callback).toBe(callback)
    vi.unstubAllGlobals()
  })

  it('returns null where there is none (server, old jsdom)', () => {
    vi.stubGlobal('ResizeObserver', undefined)
    expect(Dom.createResizeObserver(() => {})).toBeNull()
    vi.unstubAllGlobals()
  })
})

describe('trackPointer', () => {
  it('follows mouse and touch on window until released, then stops', () => {
    const moves = []
    const end = vi.fn()
    Dom.trackPointer({ move: point => moves.push(point.clientX), end })

    document.dispatchEvent(
      new MouseEvent('mousemove', { clientX: 5, bubbles: true })
    )
    const touchmove = new Event('touchmove', { cancelable: true })
    touchmove.touches = [{ clientX: 7 }]
    window.dispatchEvent(touchmove)
    window.dispatchEvent(new MouseEvent('mouseup'))
    window.dispatchEvent(new MouseEvent('mousemove', { clientX: 9 }))

    expect(moves).toEqual([5, 7])
    expect(end).toHaveBeenCalledTimes(1)
  })

  it('returns a function that stops tracking', () => {
    const move = vi.fn()
    const stop = Dom.trackPointer({ move })
    stop()
    window.dispatchEvent(new MouseEvent('mousemove'))
    expect(move).not.toHaveBeenCalled()
  })

  it('stops on touchcancel (a gesture taking the touch over)', () => {
    const move = vi.fn()
    const end = vi.fn()
    Dom.trackPointer({ move, end })

    window.dispatchEvent(new Event('touchcancel'))
    const touchmove = new Event('touchmove')
    touchmove.touches = [{ clientX: 1 }]
    window.dispatchEvent(touchmove)

    expect(end).toHaveBeenCalledTimes(1)
    expect(move).not.toHaveBeenCalled()
  })
})
