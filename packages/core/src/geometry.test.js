import { describe, it, expect, vi } from 'vitest'
import * as Geometry from './geometry'

const viewport = { width: 1000, height: 800 }
const centre = { x: 0.5, y: 0.5 }
const noShift = { left: 0, top: 0 }
const px = value => ({ value, type: 'px' })
const pct = value => ({ value, type: '%' })

const width = (size, extra = {}) =>
  Geometry.modalWidth({
    width: size,
    viewport,
    adaptive: false,
    minWidth: 0,
    maxWidth: Infinity,
    ...extra
  })

const height = (size, extra = {}) =>
  Geometry.modalHeight({
    height: size,
    renderedHeight: 0,
    viewport,
    adaptive: false,
    minHeight: 0,
    maxHeight: Infinity,
    ...extra
  })

describe('Geometry.inRange', () => {
  it.each([
    [0, 10, 5, 5],
    [0, 10, -5, 0],
    [0, 10, 15, 10],
    [0, 10, 0, 0],
    [0, 10, 10, 10]
  ])('inRange(%d, %d, %d) === %d', (from, to, value, expected) => {
    expect(Geometry.inRange(from, to, value)).toBe(expected)
  })

  // Characterizes an inverted range (from > to), which Modal hits when the
  // modal is wider than the viewport (maxLeft < 0). The lower bound wins for
  // values below it, the upper bound otherwise.
  it('with an inverted range, clamps below-from to from, else to to', () => {
    expect(Geometry.inRange(0, -100, -50)).toBe(0)
    expect(Geometry.inRange(0, -100, 10)).toBe(-100)
  })
})

describe('resolveSize', () => {
  it('passes px through and resolves % against the viewport dimension', () => {
    expect(Geometry.resolveSize(px(420), 1000)).toBe(420)
    expect(Geometry.resolveSize(pct(25), 800)).toBe(200)
  })
})

describe('modalWidth / modalHeight', () => {
  it('resolves px and %', () => {
    expect(width(px(600))).toBe(600)
    expect(width(pct(50))).toBe(500)
    expect(height(pct(25))).toBe(200)
  })

  it('ignores min/max unless adaptive', () => {
    expect(width(px(1200), { maxWidth: 500 })).toBe(1200)
  })

  it('fits the viewport, then max, when adaptive', () => {
    expect(width(px(1200), { adaptive: true })).toBe(1000)
    expect(width(px(1200), { adaptive: true, maxWidth: 700 })).toBe(700)
    expect(height(px(900), { adaptive: true })).toBe(800)
  })

  it('lets min win over the viewport when adaptive', () => {
    expect(width(px(1200), { adaptive: true, minWidth: 1100 })).toBe(1100)
    expect(width(px(100), { adaptive: true, minWidth: 300 })).toBe(300)
  })

  it('uses the rendered height for height "auto"', () => {
    expect(height({ value: 0, type: 'auto' }, { renderedHeight: 240 })).toBe(
      240
    )
  })
})

describe('autoMaxHeight', () => {
  const css = (adaptive, minHeight = 0) =>
    Geometry.autoMaxHeight({ viewport, adaptive, minHeight })

  it('caps at the viewport (or minHeight) only when adaptive', () => {
    expect(css(false)).toBeUndefined()
    expect(css(true)).toBe('800px')
    expect(css(true, 850)).toBe('850px')
  })

  it('never caps a scrollable modal, which grows and scrolls instead (#674)', () => {
    expect(
      Geometry.autoMaxHeight({
        viewport,
        adaptive: true,
        minHeight: 0,
        scrollable: true
      })
    ).toBeUndefined()
  })
})

describe('modalPosition', () => {
  const position = (w, h, extra = {}) =>
    Geometry.modalPosition({
      viewport,
      width: w,
      height: h,
      isAutoHeight: false,
      shift: noShift,
      pivot: centre,
      ...extra
    })

  it('places the modal by pivot in the free space', () => {
    expect(position(600, 300)).toEqual({ left: 200, top: 250 })
    expect(position(600, 300, { pivot: { x: 0, y: 1 } })).toEqual({
      left: 0,
      top: 500
    })
  })

  it('adds the shift and clamps into the viewport', () => {
    expect(position(600, 300, { shift: { left: 50, top: -30 } })).toEqual({
      left: 250,
      top: 220
    })
    expect(position(600, 300, { shift: { left: 900, top: 900 } })).toEqual({
      left: 400,
      top: 500
    })
  })

  it('pins a modal larger than the viewport to the top-left', () => {
    expect(position(1200, 1000)).toEqual({ left: 0, top: 0 })
  })

  it('truncates to integers', () => {
    expect(position(601, 301)).toEqual({ left: 199, top: 249 })
  })

  it('leaves top undefined for an unmeasured auto-height modal', () => {
    expect(position(600, 0, { isAutoHeight: true }).top).toBeUndefined()
    expect(position(600, 0).top).toBe(400)
  })
})

describe('clampShift', () => {
  const clamp = shift =>
    Geometry.clampShift({
      viewport,
      width: 600,
      height: 300,
      shift,
      pivot: centre
    })

  it('pulls an out-of-bounds shift back to the nearest edge', () => {
    expect(clamp({ left: 1000, top: 1000 })).toEqual({ left: 200, top: 250 })
    expect(clamp({ left: -1000, top: -1000 })).toEqual({
      left: -200,
      top: -250
    })
  })

  it('returns an in-bounds shift unchanged', () => {
    expect(clamp({ left: 50, top: -30 })).toEqual({ left: 50, top: -30 })
  })
})

describe('modalPosition rounding', () => {
  it('floors tiny floats instead of parsing their exponent', () => {
    // 600 + 5e-7 wide in a 1000 viewport, pivot 0 + shift 5e-7
    const { left } = Geometry.modalPosition({
      viewport,
      width: 600,
      height: 300,
      isAutoHeight: false,
      shift: { left: 5e-7, top: 0 },
      pivot: { x: 0, y: 0 }
    })
    expect(left).toBe(0)
  })
})

describe('resizeShift', () => {
  // Grows a centred 600x300 modal from `handle` by `growth` and returns the
  // edges before and after.
  const edges = (w, h, shift) => {
    const { left, top } = Geometry.modalPosition({
      viewport,
      width: w,
      height: h,
      isAutoHeight: false,
      shift,
      pivot: centre
    })
    return { left, top, right: left + w, bottom: top + h }
  }

  it.each([
    [Geometry.Handle.Right, 100, 0, ['left', 'top', 'bottom']],
    [Geometry.Handle.Left, 100, 0, ['right', 'top', 'bottom']],
    [Geometry.Handle.Bottom, 0, 100, ['left', 'right', 'top']],
    [Geometry.Handle.Top, 0, 100, ['left', 'right', 'bottom']],
    [Geometry.Handle.BottomRight, 100, 100, ['left', 'top']],
    [Geometry.Handle.BottomLeft, 100, 100, ['right', 'top']],
    [Geometry.Handle.TopRight, 100, 100, ['left', 'bottom']],
    [Geometry.Handle.TopLeft, 100, 100, ['right', 'bottom']]
  ])('%s keeps %j fixed', (handle, dw, dh, fixed) => {
    const before = edges(600, 300, noShift)
    const shift = Geometry.resizeShift({
      handle,
      growth: { width: dw, height: dh },
      shift: noShift
    })
    const after = edges(600 + dw, 300 + dh, shift)

    for (const edge of fixed) {
      expect(after[edge]).toBe(before[edge])
    }
  })

  it.each([[{ x: 0, y: 0 }], [{ x: 1, y: 1 }], [{ x: 0.2, y: 0.7 }]])(
    'keeps the opposite edges fixed with pivot %j',
    pivot => {
      const at = (w, h, shift) => {
        const { left, top } = Geometry.modalPosition({
          viewport,
          width: w,
          height: h,
          isAutoHeight: false,
          shift,
          pivot
        })
        return { left, top, right: left + w, bottom: top + h }
      }
      // Start away from the window edges so clamping doesn't interfere.
      const start = { left: 100 - pivot.x * 200, top: 100 - pivot.y * 200 }
      const cases = [
        [Geometry.Handle.Right, 100, 0, ['left', 'top']],
        [Geometry.Handle.Left, 100, 0, ['right', 'top']],
        [Geometry.Handle.Bottom, 0, 100, ['top', 'left']],
        [Geometry.Handle.TopLeft, 100, 100, ['right', 'bottom']]
      ]
      for (const [handle, dw, dh, fixed] of cases) {
        const before = at(600, 300, start)
        const shift = Geometry.resizeShift({
          handle,
          growth: { width: dw, height: dh },
          shift: start,
          pivot
        })
        const after = at(600 + dw, 300 + dh, shift)
        for (const edge of fixed)
          expect(after[edge], handle + ' ' + edge).toBe(before[edge])
      }
    }
  )

  it('leaves the shift alone for an unknown handle', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const shift = { left: 5, top: 6 }

    expect(
      Geometry.resizeShift({
        handle: 'nope',
        growth: { width: 1, height: 1 },
        shift
      })
    ).toBe(shift)
    expect(error).toHaveBeenCalled()
  })
})

describe('resizedSize, min over max', () => {
  it('keeps minWidth when the window is narrower than it', () => {
    const result = Geometry.resizedSize({
      handle: Geometry.Handle.Bottom,
      pointer: { x: 300, y: 500 },
      previousPointer: { x: 300, y: 400 },
      element: { left: 0, top: 0, width: 800, height: 300 },
      viewport: { width: 600, height: 800 },
      min: { width: 800, height: 0 },
      max: { width: 600, height: 800 }
    })

    expect(result.width).toBe(800)
  })
})

describe('resizedSize', () => {
  const element = { left: 200, top: 250, width: 600, height: 300 }
  const size = (handle, pointer, previousPointer, extra = {}) =>
    Geometry.resizedSize({
      handle,
      pointer,
      previousPointer,
      element,
      viewport,
      min: { width: 0, height: 0 },
      max: { width: 1000, height: 800 },
      ...extra
    })

  it.each([
    [Geometry.Handle.Right, { x: 850, y: 400 }, { x: 800, y: 400 }, [650, 300]],
    [
      Geometry.Handle.Bottom,
      { x: 500, y: 600 },
      { x: 500, y: 550 },
      [600, 350]
    ],
    [Geometry.Handle.Left, { x: 150, y: 400 }, { x: 200, y: 400 }, [650, 300]],
    [Geometry.Handle.Top, { x: 500, y: 200 }, { x: 500, y: 250 }, [600, 350]],
    [
      Geometry.Handle.TopLeft,
      { x: 150, y: 200 },
      { x: 200, y: 250 },
      [650, 350]
    ],
    [
      Geometry.Handle.BottomRight,
      { x: 850, y: 600 },
      { x: 800, y: 550 },
      [650, 350]
    ]
  ])('%s to %j → %j', (handle, pointer, previous, [w, h]) => {
    expect(size(handle, pointer, previous)).toEqual({ width: w, height: h })
  })

  it('clamps to [min, max]', () => {
    expect(
      size(
        Geometry.Handle.BottomRight,
        { x: 990, y: 790 },
        { x: 800, y: 550 },
        { min: { width: 0, height: 0 }, max: { width: 700, height: 320 } }
      )
    ).toEqual({ width: 700, height: 320 })
    expect(
      size(
        Geometry.Handle.Right,
        { x: 300, y: 400 },
        { x: 800, y: 400 },
        {
          min: { width: 500, height: 0 }
        }
      ).width
    ).toBe(500)
  })

  it('treats a pointer outside the viewport as on its edge', () => {
    expect(
      size(Geometry.Handle.Right, { x: 1200, y: 400 }, { x: 800, y: 400 })
    ).toEqual(
      size(Geometry.Handle.Right, { x: 1000, y: 400 }, { x: 800, y: 400 })
    )
    expect(
      size(Geometry.Handle.Bottom, { x: 500, y: 900 }, { x: 500, y: 550 })
    ).toEqual(
      size(Geometry.Handle.Bottom, { x: 500, y: 800 }, { x: 500, y: 550 })
    )
  })

  it('clampPointer holds a pointer inside the viewport', () => {
    expect(Geometry.clampPointer({ x: -40, y: 900 }, viewport)).toEqual({
      x: 0,
      y: 800
    })
    expect(Geometry.clampPointer({ x: 10, y: 20 }, viewport)).toEqual({
      x: 10,
      y: 20
    })
  })
})

describe('resizedAxes', () => {
  it.each([
    [Geometry.Handle.Left, { width: true, height: false }],
    [Geometry.Handle.Right, { width: true, height: false }],
    [Geometry.Handle.Top, { width: false, height: true }],
    [Geometry.Handle.Bottom, { width: false, height: true }],
    [Geometry.Handle.TopLeft, { width: true, height: true }],
    [Geometry.Handle.BottomRight, { width: true, height: true }],
    ['nope', { width: false, height: false }]
  ])('%s changes %o', (handle, axes) => {
    expect(Geometry.resizedAxes(handle)).toEqual(axes)
  })
})
