import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import Resizer from './Resizer.vue'
import { setViewport } from '../__tests__/helpers'

const ALL_EDGES = ['r', 'br', 'b', 'bl', 'l', 'tl', 't', 'tr']

let wrapper
let modalEl

/**
 * Mounts the resizer inside a 600x300 "modal" element at offset (200, 250),
 * mirroring how Modal renders it.
 */
const mountResizer = (props = {}) => {
  modalEl = document.createElement('div')
  modalEl.style.width = '600px'
  modalEl.style.height = '300px'
  Object.defineProperty(modalEl, 'offsetLeft', { value: 200 })
  Object.defineProperty(modalEl, 'offsetTop', { value: 250 })
  document.body.appendChild(modalEl)

  wrapper = mount(Resizer, {
    attachTo: modalEl,
    props: {
      viewportWidth: 1000,
      viewportHeight: 800,
      resizeEdges: ALL_EDGES,
      ...props
    }
  })
  // Like in Modal, the resizer's parent is the modal element.
  modalEl.replaceChildren(wrapper.element)
  return wrapper
}

const mouse = (target, type, clientX, clientY) =>
  target.dispatchEvent(
    new MouseEvent(type, { clientX, clientY, bubbles: true, cancelable: true })
  )

/** Press on a handle at (x0, y0), move to (x1, y1); returns emitted payload. */
const drag = (handle, [x0, y0], [x1, y1]) => {
  mouse(wrapper.find(`.vue-modal-${handle}`).element, 'mousedown', x0, y0)
  mouse(window, 'mousemove', x1, y1)
  const events = wrapper.emitted('resize') || []
  return events[events.length - 1]?.[0]
}

const lastSize = () => {
  const events = wrapper.emitted('resize') || []
  return events[events.length - 1]?.[0].size
}

beforeEach(() => setViewport(1000, 800))

afterEach(() => {
  mouse(window, 'mouseup', 0, 0)
  wrapper.unmount()
  modalEl.remove()
})

describe('Resizer', () => {
  it('renders one handle per enabled edge', () => {
    mountResizer({ resizeEdges: ['r', 'b', 'br'] })
    const handles = [...wrapper.element.children].map(el => el.classList[0])
    expect(handles.sort()).toEqual(
      ['vue-modal-bottom', 'vue-modal-bottomRight', 'vue-modal-right'].sort()
    )
  })

  it('shows the corner indicator unless disabled', () => {
    mountResizer()
    expect(wrapper.find('#vue-modal-triangle').exists()).toBe(true)
    wrapper.unmount()
    modalEl.remove()

    mountResizer({ resizeIndicator: false })
    expect(wrapper.find('#vue-modal-triangle').exists()).toBe(false)
  })

  // right/bottom edges follow the pointer's absolute position;
  // left/top edges grow by the pointer delta.
  it.each([
    ['right', [800, 400], [850, 400], { width: 650, height: 300 }],
    ['bottom', [500, 550], [500, 600], { width: 600, height: 350 }],
    ['bottomRight', [800, 550], [850, 600], { width: 650, height: 350 }],
    ['left', [200, 400], [150, 400], { width: 650, height: 300 }],
    ['top', [500, 250], [500, 200], { width: 600, height: 350 }],
    ['topLeft', [200, 250], [150, 200], { width: 650, height: 350 }],
    ['topRight', [800, 250], [850, 200], { width: 650, height: 350 }],
    ['bottomLeft', [200, 550], [150, 600], { width: 650, height: 350 }]
  ])('dragging %s from %j to %j resizes to %j', (handle, from, to, size) => {
    mountResizer()
    const event = drag(handle, from, to)

    expect(event.size).toEqual(size)
    expect(event.direction).toBe(`vue-modal-${handle}`)
    expect(event.dimGrowth).toEqual({
      width: size.width - 600,
      height: size.height - 300
    })
    expect(modalEl.style.width).toBe(`${size.width}px`)
    expect(modalEl.style.height).toBe(`${size.height}px`)
  })

  it('clamps to min / max', () => {
    mountResizer({ minWidth: 500, maxHeight: 320 })

    expect(drag('right', [800, 400], [300, 400]).size.width).toBe(500)
    mouse(window, 'mouseup', 0, 0)
    expect(drag('bottom', [500, 550], [500, 790]).size.height).toBe(320)
  })

  it('clamps to the window size', () => {
    mountResizer()
    setViewport(700, 800)
    expect(drag('right', [800, 400], [950, 400]).size.width).toBe(700)
  })

  it('keeps resizing with the pointer outside the window', () => {
    mountResizer()
    mouse(wrapper.find('.vue-modal-right').element, 'mousedown', 800, 400)

    mouse(window, 'mousemove', 1200, 400)
    expect(lastSize()).toEqual({ width: 800, height: 300 })

    mouse(window, 'mousemove', 900, 400)
    expect(lastSize()).toEqual({ width: 700, height: 300 })
  })

  it('does not jump when the pointer comes back from outside (left edge)', () => {
    mountResizer()
    mouse(wrapper.find('.vue-modal-left').element, 'mousedown', 200, 400)

    mouse(window, 'mousemove', -100, 400) // edge of the window: +200
    expect(lastSize().width).toBe(800)

    mouse(window, 'mousemove', 50, 400) // 50px back in: -50
    expect(lastSize().width).toBe(750)
  })

  it('stops on mouseup and emits resize-stop with the final size', () => {
    mountResizer()
    drag('right', [800, 400], [850, 400])
    mouse(window, 'mouseup', 850, 400)
    mouse(window, 'mousemove', 900, 400)

    expect(wrapper.emitted('resize')).toHaveLength(1)
    expect(wrapper.emitted('resize-stop')[0][0].size).toEqual({
      width: 650,
      height: 300
    })
    expect(wrapper.vm.clicked).toBe(false)
  })

  it('removes window listeners if destroyed mid-drag', () => {
    mountResizer()
    const remove = vi.spyOn(window, 'removeEventListener')
    mouse(wrapper.find('.vue-modal-right').element, 'mousedown', 800, 400)

    wrapper.unmount()

    expect(remove).toHaveBeenCalledWith(
      'mousemove',
      wrapper.vm.mousemove,
      false
    )
  })

  it('does not throw on pointer moves after being destroyed mid-drag', () => {
    mountResizer()
    mouse(wrapper.find('.vue-modal-right').element, 'mousedown', 800, 400)
    const vm = wrapper.vm
    wrapper.unmount()

    expect(() => vm.mousemove({ clientX: 850, clientY: 400 })).not.toThrow()
  })

  it('supports touch input', () => {
    mountResizer()
    const handle = wrapper.find('.vue-modal-right').element
    const touch = (target, type, clientX, clientY) => {
      const event = new Event(type, { bubbles: true, cancelable: true })
      event.touches = type === 'touchend' ? [] : [{ clientX, clientY }]
      target.dispatchEvent(event)
    }

    touch(handle, 'touchstart', 800, 400)
    touch(window, 'touchmove', 850, 400)
    touch(window, 'touchend')

    expect(wrapper.emitted('resize')[0][0].size).toEqual({
      width: 650,
      height: 300
    })
    expect(wrapper.emitted('resize-stop')).toHaveLength(1)
    expect(wrapper.vm.clicked).toBe(false)
  })
})
