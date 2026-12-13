/**
 * Characterization tests for Modal's sizing / positioning math.
 *
 * These pin the current numbers exactly so the geometry can be extracted
 * into framework-agnostic functions (and shared by a Vue 3 build) without
 * behavioural drift. Viewport is 1000x800 unless stated otherwise.
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { createModalVue, mountModal, setViewport } from '../__tests__/helpers'

const localVue = createModalVue()
let wrapper

const geometry = (propsData = {}, viewport = [1000, 800]) => {
  setViewport(...viewport)
  wrapper = mountModal(localVue, propsData)
  return wrapper.vm
}

beforeEach(() => setViewport(1000, 800))
afterEach(() => wrapper && wrapper.destroy())

describe('size', () => {
  it('uses the default 600x300 in px', () => {
    const vm = geometry()
    expect(vm.trueModalWidth).toBe(600)
    expect(vm.trueModalHeight).toBe(300)
  })

  it('resolves % against the viewport', () => {
    const vm = geometry({ width: '50%', height: '25%' })
    expect(vm.trueModalWidth).toBe(500)
    expect(vm.trueModalHeight).toBe(200)
  })

  it('accepts px strings and bare numeric strings', () => {
    const vm = geometry({ width: '420px', height: '310' })
    expect(vm.trueModalWidth).toBe(420)
    expect(vm.trueModalHeight).toBe(310)
  })

  it('ignores min/max when not adaptive', () => {
    const vm = geometry({ width: 1200, maxWidth: 500, minHeight: 400 })
    expect(vm.trueModalWidth).toBe(1200)
    expect(vm.trueModalHeight).toBe(300)
  })

  describe('adaptive', () => {
    it('shrinks to the viewport', () => {
      const vm = geometry({ adaptive: true, width: 1200, height: 900 })
      expect(vm.trueModalWidth).toBe(1000)
      expect(vm.trueModalHeight).toBe(800)
    })

    it('respects maxWidth / maxHeight', () => {
      const vm = geometry({
        adaptive: true,
        width: 1200,
        height: 900,
        maxWidth: 700,
        maxHeight: 500
      })
      expect(vm.trueModalWidth).toBe(700)
      expect(vm.trueModalHeight).toBe(500)
    })

    it('respects minWidth / minHeight', () => {
      const vm = geometry({
        adaptive: true,
        width: 100,
        height: 50,
        minWidth: 300,
        minHeight: 200
      })
      expect(vm.trueModalWidth).toBe(300)
      expect(vm.trueModalHeight).toBe(200)
    })

    it('lets min win over the viewport when they conflict', () => {
      const vm = geometry({ adaptive: true, width: 1200, minWidth: 1100 })
      expect(vm.trueModalWidth).toBe(1100)
    })

    it('applies % before clamping', () => {
      const vm = geometry({ adaptive: true, width: '90%', maxWidth: 800 })
      expect(vm.trueModalWidth).toBe(800)
    })
  })

  describe('height: auto', () => {
    it('uses the rendered height reported by ResizeObserver', () => {
      const vm = geometry({ height: 'auto' })
      expect(vm.isAutoHeight).toBe(true)
      vm.modal.renderedHeight = 240
      expect(vm.trueModalHeight).toBe(240)
      expect(vm.modalStyle[1].height).toBe('auto')
    })

    it('caps CSS height at the viewport when adaptive and taller than it', () => {
      const vm = geometry({ height: 'auto', adaptive: true })
      vm.modal.renderedHeight = 900
      expect(vm.autoHeight).toBe('800px')
      vm.modal.renderedHeight = 500
      expect(vm.autoHeight).toBe('auto')
    })

    it('leaves top undefined until the first measurement', () => {
      const vm = geometry({ height: 'auto' })
      expect(vm.position.top).toBeUndefined()
    })

    it.fails('BUG: does not emit an invalid "undefinedpx" top style', () => {
      const vm = geometry({ height: 'auto' })
      expect(vm.modalStyle[1].top).not.toBe('undefinedpx')
    })
  })
})

describe('position', () => {
  it('centres by default (shiftX = shiftY = 0.5)', () => {
    expect(geometry().position).toEqual({ left: 200, top: 250 })
  })

  it.each([
    [0, 0, { left: 0, top: 0 }],
    [1, 1, { left: 400, top: 500 }],
    [0.25, 0.3, { left: 100, top: 150 }]
  ])('shiftX=%s shiftY=%s → %j', (shiftX, shiftY, expected) => {
    expect(geometry({ shiftX, shiftY }).position).toEqual(expected)
  })

  it('pins to the top edge when taller than the viewport', () => {
    expect(geometry({ height: 1000 }).position.top).toBe(0)
  })

  // Vertical uses Math.max(viewport - size, 0); horizontal does not, so the
  // mount-time clamp feeds an inverted range into inRange() and the modal is
  // right-aligned with its left part off-screen.
  it('currently right-aligns a modal wider than the viewport', () => {
    expect(geometry({ width: 1200 }).position.left).toBe(-200)
  })

  it.fails('BUG: keeps the left edge of an over-wide modal on screen', () => {
    expect(geometry({ width: 1200 }).position.left).toBe(0)
  })

  it('truncates fractional positions to integers', () => {
    expect(geometry({ width: 601, height: 301 }).position).toEqual({
      left: 199,
      top: 249
    })
  })

  it('emits px styles for position and size', () => {
    expect(geometry().modalStyle[1]).toEqual({
      top: '250px',
      left: '200px',
      width: '600px',
      height: '300px'
    })
  })

  it('recomputes on window resize', async () => {
    const vm = geometry({ width: '50%' })
    setViewport(600, 400)
    window.dispatchEvent(new Event('resize'))

    expect(vm.viewportWidth).toBe(600)
    expect(vm.trueModalWidth).toBe(300)
    expect(vm.position).toEqual({ left: 150, top: 50 })
  })
})

describe('keeping a dragged modal inside the window', () => {
  it('pulls a modal dragged past the right/bottom edge back flush', () => {
    const vm = geometry()
    vm.shiftLeft = 1000
    vm.shiftTop = 1000
    vm.ensureShiftInWindowBounds()

    expect(vm.shiftLeft).toBe(200)
    expect(vm.shiftTop).toBe(250)
    expect(vm.position).toEqual({ left: 400, top: 500 })
  })

  it('pulls a modal dragged past the left/top edge back flush', () => {
    const vm = geometry()
    vm.shiftLeft = -1000
    vm.shiftTop = -1000
    vm.ensureShiftInWindowBounds()

    expect(vm.shiftLeft).toBe(-200)
    expect(vm.shiftTop).toBe(-250)
    expect(vm.position).toEqual({ left: 0, top: 0 })
  })

  it('leaves an in-bounds drag untouched', () => {
    const vm = geometry()
    vm.shiftLeft = 50
    vm.shiftTop = -30
    vm.ensureShiftInWindowBounds()

    expect(vm.shiftLeft).toBe(50)
    expect(vm.shiftTop).toBe(-30)
  })

  it('re-clamps when the window shrinks', () => {
    const vm = geometry()
    vm.shiftLeft = 200 // flush right at 1000px
    setViewport(800, 800)
    window.dispatchEvent(new Event('resize'))

    expect(vm.position.left + vm.trueModalWidth).toBe(800)
  })
})

describe('resize compensation (onModalResize)', () => {
  const resize = (vm, direction, dw, dh) =>
    vm.onModalResize({
      size: { width: 600 + dw, height: 300 + dh },
      direction,
      dimGrowth: { width: dw, height: dh }
    })

  const edges = vm => ({
    left: vm.position.left,
    right: vm.position.left + vm.trueModalWidth,
    top: vm.position.top,
    bottom: vm.position.top + vm.trueModalHeight
  })

  it('applies the new size in px', () => {
    const vm = geometry({ width: '50%' })
    resize(vm, 'vue-modal-bottomRight', 100, 50)
    expect(vm.modal).toMatchObject({
      width: 700,
      widthType: 'px',
      height: 350,
      heightType: 'px'
    })
  })

  it('keeps the centre fixed when centerResize is true (default)', () => {
    const vm = geometry()
    resize(vm, 'vue-modal-right', 100, 0)
    expect(vm.shiftLeft).toBe(0)
    expect(edges(vm)).toMatchObject({ left: 150, right: 850 })
  })

  it.each([
    ['vue-modal-right', 100, 0, ['left', 'top', 'bottom']],
    ['vue-modal-bottom', 0, 100, ['left', 'right', 'top']],
    ['vue-modal-bottomRight', 100, 100, ['left', 'top']],
    ['vue-modal-left', 100, 0, ['right', 'top', 'bottom']],
    ['vue-modal-top', 0, 100, ['left', 'right', 'bottom']],
    ['vue-modal-topLeft', 100, 100, ['right', 'bottom']],
    ['vue-modal-topRight', 100, 100, ['left', 'bottom']],
    ['vue-modal-bottomLeft', 100, 100, ['right', 'top']]
  ])(
    'with centerResize=false, dragging %s keeps the opposite edges fixed',
    (direction, dw, dh, fixed) => {
      const vm = geometry({ centerResize: false })
      const before = edges(vm)

      resize(vm, direction, dw, dh)

      const after = edges(vm)
      for (const edge of fixed) {
        expect(after[edge]).toBe(before[edge])
      }
    }
  )

  it('emits "resize" with the modal name', () => {
    const vm = geometry()
    resize(vm, 'vue-modal-right', 10, 0)
    expect(wrapper.emitted('resize')[0][0].name).toBe('test')
  })

  // `const { size } = this.modal` — modal has no `size` key.
  it.fails('BUG: the "resize" event carries the new size', () => {
    const vm = geometry()
    resize(vm, 'vue-modal-right', 10, 0)
    expect(wrapper.emitted('resize')[0][0].size).toEqual({
      width: 610,
      height: 300
    })
  })
})
